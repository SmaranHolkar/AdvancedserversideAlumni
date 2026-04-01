// Handles client-side login form submission.
// Validates input fields, posts credentials to the /alumni/retrieveByEmail endpoint, and redirects on success.
document.getElementById('btnLogin').addEventListener('click', async (e)=>{
    
    const email = document.getElementById('email').value
    const password = document.getElementById('password').value
    if(!email || !password){
        alert('Please In all fields')
        return 
    }
    if(password.trim().length < 8){
        alert('Passwords must be 8 characters or more')
        return
    }
    const userData = {
        "email": email,
        "password": password 
    }
    const response = await fetch('/alumni/retrieveByEmail', {
        method: 'POST',
        headers:{
            'Content-Type' : 'application/json'
        },
        body: JSON.stringify(userData)
    })
    console.log(response.url)
    
    if(response.redirected){
        window.location.href = response.url
    } else {
        const result = await response.json();
        if (result === 'failed') {
            alert("Incorrect credentials! Please try again.");
        }
    }
})