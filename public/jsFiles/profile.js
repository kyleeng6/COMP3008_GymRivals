function logout() {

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

    xhttp.open('POST', `./logout`);			
    xhttp.setRequestHeader('Accept', 'text/html');
    xhttp.send();
}