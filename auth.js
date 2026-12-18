
const API_BASE = "https://student-timetable-backend-api.onrender.com/api/auth";

const registerForm = document.querySelector("#register-form");
const loginForm = document.querySelector("#login-form");

// REGISTER
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const button = document.querySelector("#register-btn");
    const message = document.querySelector("#register-message");

    const userData = {
      fullName: document.querySelector("#fullName").value.trim(),
      email: document.querySelector("#email").value.trim(),
      institution: document.querySelector("#institution").value.trim(),
      faculty: document.querySelector("#faculty").value.trim(),
      password: document.querySelector("#password").value
    };

    button.disabled = true;
    button.textContent = "Creating account...";
    message.textContent = "";

    try {
      const response = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(userData)
      });

      const text = await response.text();

let data;

try {
  data = JSON.parse(text);
} catch {
  throw new Error(
    "Server returned an invalid response. Check your API URL and backend."
  );
}

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      message.textContent = data.message;
      message.className = "message success";

      registerForm.reset();

      setTimeout(() => {
        window.location.href = "login.html";
      }, 1500);

    } catch (error) {
      message.textContent = error.message;
      message.className = "message error";

    } finally {
      button.disabled = false;
      button.textContent = "Create Account";
    }
  });
}


// LOGIN
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const button = document.querySelector("#login-btn");
    const message = document.querySelector("#login-message");

    const loginData = {
      fullName: document.querySelector("#login-fullName").value.trim(),
      email: document.querySelector("#login-email").value.trim(),
      password: document.querySelector("#login-password").value
    };

    button.disabled = true;
    button.textContent = "Logging in...";
    message.textContent = "";

    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(loginData)
      });

      const text = await response.text();

let data;

try {
  data = JSON.parse(text);
} catch {
  throw new Error(
    "Server returned an invalid response. Check your API URL and backend."
  );
}

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      message.textContent = "Login successful!";
      message.className = "message success";

      setTimeout(() => {
        window.location.href = "index.html";
      }, 700);

    } catch (error) {
      message.textContent = error.message;
      message.className = "message error";

    } finally {
      button.disabled = false;
      button.textContent = "Login";
    }
  });
}
