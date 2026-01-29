document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const loginBtn = document.getElementById('loginBtn');
    const btnText = document.getElementById('btnText');
    const spinner = document.getElementById('spinner');
    const roleIndicator = document.getElementById('roleIndicator');
    const notification = document.getElementById('notification');

    // 1. Password Toggle
    document.getElementById('togglePassword')?.addEventListener('click', function() {
        const type = passwordInput.type === 'password' ? 'text' : 'password';
        passwordInput.type = type;
        this.classList.toggle('fa-eye');
        this.classList.toggle('fa-eye-slash');
    });

    // 2. Dynamic Role Detection (UI Polish)
    emailInput?.addEventListener('input', (e) => {
        if (e.target.value.toLowerCase().includes('admin')) {
            roleIndicator.textContent = "Administrator Mode";
            roleIndicator.classList.add('admin-mode');
        } else {
            roleIndicator.textContent = "Standard User";
            roleIndicator.classList.remove('admin-mode');
        }
    });

    // 3. Notification Logic
    function notify(msg, type) {
        if (notification) {
            notification.textContent = msg;
            notification.className = `notification show ${type}`;
            setTimeout(() => notification.classList.remove('show'), 3000);
        }
    }

    // 4. Login Submission Logic
    loginForm?.addEventListener('submit', async (e) => {
        e.preventDefault();

        // UI Loading State
        loginBtn.disabled = true;
        btnText.style.display = 'none';
        spinner.style.display = 'block';

        const loginData = {
            email: emailInput.value,
            password: passwordInput.value
        };

        try {
            const response = await fetch('http://127.0.0.1:8000/login/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(loginData),
                credentials: 'include' // សំខាន់៖ ដើម្បីទទួលយក Session Cookie ពី Django
            });

            const result = await response.json();

            if (response.ok) {
                notify("ចូលគណនីជោគជ័យ✅", "success");

                // រក្សាទុកទិន្នន័យ User ទាំងអស់
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('userEmail', result.email);
                localStorage.setItem('userRole', result.role);
                localStorage.setItem('userId', result.user_id);

                setTimeout(() => {
                    window.location.href = "/HTML/HomePage/index.html";
                }, 1500);
            } else {
                notify(result.error || "ពាក្យសម្ងាត់ឬអុីម៉ែលមិនត្រឹមត្រូវ", "error");
            }
        } catch (error) {
            console.error("API Error:", error);
            notify("មិនអាចតភ្ជាប់ទៅកាន់ Server បានទេ", "error");
        } finally {
            loginBtn.disabled = false;
            btnText.style.display = 'block';
            spinner.style.display = 'none';
        }
    });
});

// =========================== Logout Function ===============================
async function handleLogout() {

    Swal.fire({
        title: 'ចង់ Logout មែនទេ?',
        text: 'អ្នកនឹងត្រូវចាកចេញពីគណនី',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Logout',
        cancelButtonText: 'បោះបង់',
        confirmButtonColor: '#d33',
        borderRadius: '15px'
    }).then(async (result) => {
        if (!result.isConfirmed) return;

        try {
            await fetch('http://127.0.0.1:8000/logout/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCookie('csrftoken')
                },
                credentials: 'include'
            });
        } catch (error) {
            console.warn('Logout API error, force logout');
        }

        clearAllUserData();
    });
}

// ================= Clear User Data =================
function clearAllUserData() {

    // 1. Storage
    localStorage.clear();
    sessionStorage.clear();

    // 2. Cookies
    document.cookie = "sessionid=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = "csrftoken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

    // 3. Success Alert + Redirect
    Swal.fire({
        icon: 'success',
        title: 'Logout ជោគជ័យ',
        timer: 1500,
        showConfirmButton: false
    }).then(() => {
        window.location.href = '/HTML/HomePage/index.html';
    });
}

// ================= CSRF Helper =================
function getCookie(name) {
    return document.cookie
        .split('; ')
        .find(row => row.startsWith(name + '='))?.split('=')[1] || null;
}

// ================= Bind Button =================
document.addEventListener('click', (e) => {
    if (e.target.closest('#logoutBtn')) {
        handleLogout();
    }
});
