const express = require('express');
const path = require('path');
const app = express();

const AuthRouter = require('./routes/AuthRouter');
const MessagesRouter = require('./routes/MessagesRouter');

const cookieParser = require('cookie-parser');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.resolve(__dirname, "client/dist")));

app.use('/api/', AuthRouter);
app.use('/api/message/', MessagesRouter);

app.get(/^\/(?!api).*/, (req, res) => {
    res.sendFile(path.resolve(__dirname, "client/dist", "index.html"));
});

app.use((err, req, res, next) => {
    console.log(err);
    res.status(err.statusCode || 500).json({ error: err.message });
})



const PORT = 3000;
app.listen(PORT, () => {
    console.log(`server runing on port ${PORT}`);
})