const express = require("express");

const PORT = process.env.PORT || 8080

const app = express();

app.get("/", function(request, response){

    response.send("<h2>HELLO</h2>");
});

app.get("/all", function(request, response){

    response.send("<h1>SALAM</h1>");
});

app.listen(PORT, () => console.log('server started on post', PORT));