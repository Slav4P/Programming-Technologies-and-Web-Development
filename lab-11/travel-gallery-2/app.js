const express = require("express");
const photoRouter = require('./src/routes/photoRoutes')

const PORT = process.env.PORT || 8080

const app = express();

app.use(express.json())
app.use('/api', photoRouter)

app.listen(PORT, () => console.log('server started on post', PORT));