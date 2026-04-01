// Handles client-side alumni registration form submission.
// Validates passwords match, constructs user data payload, and posts to the /alumni/create endpoint.
document.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    //get form data
    const fn = document.querySelector('input[name="firstname"]').value;
    const sn = document.querySelector('input[name="surname"]').value;
    const email = document.querySelector('input[name="email"]').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    //check if passwords match
    if (password !== confirmPassword) {
        alert("Passwords do not match!");
        return;
    }
    //create user data object                       
    const userData = {
        fn: fn,
        sn: sn,
        email: email,
        password: password,
        userType: 'Alumni' // Required by the database schema
    };
    //send data to server
    try {
        const response = await fetch('/alumni/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        //handle response
        const result = await response.json();
        if (result.success) {
            alert("Account created successfully! Please login.");
            window.location.href = '/ui/';
        } else {
            alert("Registration failed: " + (result.message || "Unknown error"));
        }
    } catch (err) {
        console.error(err);
        alert("Network error. Please ensure the server is running.");
    }
});
