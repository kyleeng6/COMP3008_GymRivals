function sendLogin() {
    // Getting user input
    const username = document.getElementById('username').value;
	const password = document.getElementById('password').value;
    console.log(username, password);

    // AJAX Request
    let xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
        if (this.readyState == 4) {
            if (this.status == 200) {
                window.location.href = "./home";
            } else if (this.status == 400) {
                alert(xhttp.responseText);
            }
        }
    };

    let summary = { username: username, password: password };
	let data = JSON.stringify(summary);

    xhttp.open('POST', `./login`);			
    xhttp.setRequestHeader('Content-Type', 'application/json');
    xhttp.setRequestHeader('Accept', 'text/html');
    xhttp.send(data);

}

function sendRegistration() {
    // Getting user input
    const email = document.getElementById('email').value;
    const username = document.getElementById('username1').value;
	const password = document.getElementById('password2').value;
    console.log(email, username, password);

    // AJAX Request
    let xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
        if (this.readyState == 4) {
            if (this.status == 200) {
                window.location.href = "./home";
            } else if (this.status == 400) {
                alert(xhttp.responseText);
            }
        }
    };

    let summary = { email: email, username: username, password: password };
	let data = JSON.stringify(summary);

    xhttp.open('POST', `./register`);			
    xhttp.setRequestHeader('Content-Type', 'application/json');
    xhttp.setRequestHeader('Accept', 'text/html');
    xhttp.send(data);

}