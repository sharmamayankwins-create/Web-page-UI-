//  PASSWORD MATCH CHECK
document.addEventListener("input", function () {
  const password = document.getElementById("password")?.value;
  const confirm = document.getElementById("confirm_password")?.value;
  const msg = document.getElementById("password_match_message");

  if (msg && confirm !== undefined) {
    if (confirm.length === 0) {
      msg.textContent = "";
    } else if (password !== confirm) {
      msg.textContent = "Passwords do not match.";
      msg.style.color = "red";
    } else {
      msg.textContent = "Passwords match.";
      msg.style.color = "green";
    }
  }
});

// TOGGLE PASSWORD SHOW/HIDE 
function togglePassword(fieldId, button) {
  const input = document.getElementById(fieldId);
  if (input) {
    if (input.type === "password") {
      input.type = "text";
      button.textContent = "Hide";
    } else {
      input.type = "password";
      button.textContent = "Show";
    }
  }
}

document.addEventListener("DOMContentLoaded", function () {
  //  SIGNUP PAGE 
  const signupForm = document.getElementById("signupForm");
  if (signupForm) {
    signupForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const fullName = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value.trim();
      const confirmPassword = document.getElementById("confirm_password").value.trim();
      const phone = document.getElementById("phonenumber").value.trim();
      const gender = signupForm.querySelector("input[name='gender']:checked").value;

      if (password !== confirmPassword) {
        alert("Passwords do not match!");
        return;
      }

      // Split full name into first and last
      const nameParts = fullName.split(" ");
      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || "";

      const userData = {
        firstName,
        lastName,
        email,
        password,
        phone,
        gender,
        image: ""
      };

      // ✅ Save to json-server
fetch("http://localhost:3000/users", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(userData)
})
  .then(res => {
    if (!res.ok) {
      throw new Error("Server responded with status " + res.status);
    }
    return res.json();
  })
  .then(() => {
    // redirect after successful save
    window.location.href = "index.html";
  })
  .catch(err => {
    console.error("Error saving user:", err);
    alert("Error saving user! Please try again.");
  });
    });
  }

  // LOGIN PAGE 
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const email = loginForm.querySelector("input[name='email']").value.trim();
      const password = loginForm.querySelector("input[name='password']").value.trim();

      fetch(`http://localhost:3000/users?email=${email}&password=${password}`)
        .then(res => res.json())
        .then(users => {
          if (users.length > 0) {
            alert("Login successful! Redirecting...");
            // Save logged-in user ID
            sessionStorage.setItem("loggedInUserId", users[0].id);
            setTimeout(() => {
              window.location.href = "Mainpage.html";
            }, 1000);
          } else {
            alert("Invalid email or password!");
          }
        })
        .catch(() => alert("Login request failed!"));
    });
  }

  // PROFILE PAGE 
  const profileForm = document.getElementById("profileForm");
  if (profileForm) {
    const userId = sessionStorage.getItem("loggedInUserId");
    if (!userId) return;

    // Fetch user data
    fetch(`http://localhost:3000/users/${userId}`)
      .then(res => res.json())
      .then(userData => {
        if (userData) {
          document.getElementById("firstName").value = userData.firstName || "";
          document.getElementById("lastName").value = userData.lastName || "";
          document.getElementById("email").value = userData.email || "";
          document.getElementById("phone").value = userData.phone || "";
          document.getElementById("gender").value = userData.gender || "";

          if (userData.image) {
            document.getElementById("imagePreview").innerHTML =
              `<img src="${userData.image}" alt="Profile">`;
          }

          // Save updates back to server
          profileForm.addEventListener("submit", function (e) {
            e.preventDefault();

            const updatedUser = {
              ...userData,
              firstName: document.getElementById("firstName").value.trim(),
              lastName: document.getElementById("lastName").value.trim(),
              email: document.getElementById("email").value.trim(),
              phone: document.getElementById("phone").value.trim(),
              gender: document.getElementById("gender").value
            };

            fetch(`http://localhost:3000/users/${userId}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(updatedUser)
            })
              .then(() => alert("Profile updated!"))
              .catch(() => alert("Error updating profile!"));
          });
        }
      });
  }
});

//IMAGE UPLOAD SAVE 
function previewImage(event) {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      document.getElementById("imagePreview").innerHTML =
        `<img src="${e.target.result}" alt="Profile">`;

      const userId = sessionStorage.getItem("loggedInUserId");
      if (userId) {
        fetch(`http://localhost:3000/users/${userId}`)
          .then(res => res.json())
          .then(userData => {
            userData.image = e.target.result;
            return fetch(`http://localhost:3000/users/${userId}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(userData)
            });
          })
          .then(() => console.log("Profile image updated"))
          .catch(() => alert("Error updating image!"));
      }
    };
    reader.readAsDataURL(file);
  }
}
