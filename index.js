/*
    Assignement #1
    COMP 4601
    Carleton University
    Kyle Eng
    101192595
*/

// ====================| MODULES + GLOBAL VARIABLES |==================== //
// EXPRESS  
const express = require(`express`);
const session = require("express-session");
const app = express();

// PATH
const path = require(`path`);
const url = require(`url`);

// MONGODB
const uri = `mongodb://127.0.0.1`;
const db_name = "comp3008_a1db"
const { MongoClient, ObjectId } = require(`mongodb`);
const mc = new MongoClient(uri);
const db = mc.db(db_name);

// DB COLLECTIONS
const users = 'users'
const sessions = 'sessions'

const MongoDBStore = require('connect-mongodb-session')(session);
const store = new MongoDBStore({
	uri: uri+'/'+db_name,
	collection: sessions
});

// OTHER
const fs = require('fs'); 
const PORT = 3000;

let quotes = {};
let num_quotes = 0;

let demos = {};
let num_demos = 0;

let recipes = {};
let num_recipes = 0;

// TEMPLATE ENGINE SETUP 
app.set(`view engine`, `pug`);
app.set(`views`, __dirname + `/views`);

// MIDDLEWARE
app.use(express.static(__dirname + `/public`));	// use public folder for serving static files
app.use(express.json());			
app.use(express.urlencoded({extended: true}));

app.use ((req, res, next)=> {
    console.log(`${req.method}: ${req.url}`);
    next();
});

app.use(
	session({ 
		secret: 'comp3008-a1',
		resave: true,               // saves the session after ever request
    	saveUninitialized: false,   // stores the session if it hasn't been stored
		store: store                
	})
);



startServer();

// ====================| HELPER FUNCTIONS |==================== //
async function startServer() {
    connectMongo();
    initQuotes();
    initDemosRecipes();

    app.listen(PORT, () => {
        console.log(`[SUCCESS]=> Your application is running on port ${PORT} `);
    });
}

async function connectMongo() {
    try {
        await mc.connect();
        let testUser = {
            username: "comp3008",
            password: "password"
        }
        const filter = {username: testUser.username};
        const user = await db.collection(users).findOne(filter);
        if (user === null) {
            await db.collection(users).insertOne(testUser);
        }
    } catch(err) {
        console.log(`[ERROR]=> Failed connection to MongoDB.`, err);
    } finally {
        console.log(`[SUCCESS]=> Connected to MongoDB.`);
    }
}

async function initQuotes() {
    fs.readFile('public/jsonData/quotes.json', 'utf8', function(err, contents) {
        if (err) {
            console.log('Error: Could not parse quotes.json', err);
            return;
        }
        const data = JSON.parse(contents);
        for (const quote of data) { 
            quotes[num_quotes++] = quote;
        }
    });
}

async function initDemosRecipes() {
    fs.readFile('public/jsonData/demos.json', 'utf8', function(err, contents) {
        if (err) {
            console.log('Error: Could not parse demos.json', err);
            throw err;
        }
        const data = JSON.parse(contents);
        for (const demo of data) { 
            demos[num_demos++] = demo;
        }
    });

    fs.readFile('public/jsonData/recipes.json', 'utf8', function(err, contents) {
        if (err) {
            console.log('Error: Could not parse recipes.json', err);
            throw err;
        }
        const data = JSON.parse(contents);
        for (const recipe of data) { 
            recipes[num_recipes++] = recipe;
        }
    });

   
}

// ====================| ROUTING |==================== //

// GET REQUESTS
app.get([`/home`], sendHome);                   //
app.get([`/explore`], sendExplore);             //
app.get([`/training`], sendTraining);            //
app.get([`/leaderboards`], sendLeaderboards);   //
app.get([`/profile`], sendProfile);             //

// app.get([`/you/:id`], sendProgress);            //

app.get([`/login`], sendLogin);                 //
app.get([`/dailytasks`, sendDailyTask])

// POST REQUESTS
app.post("/login", login);						// registers the user if username is unique
app.post("/register", register);				// logs in the user if credentials match
app.post("/logout", logout);					// registers the user if username is unique



// ====================| ROUTE HANDLING |==================== //

// GET REQUESTS
async function sendHome(req, res, err) {
    const currentDate = new Date();
    let dayOfMonth = currentDate.getDate();
    if (dayOfMonth > num_quotes) {dayOfMonth = 0;}
    res.render("pages/home", {session: req.session, quote: quotes[dayOfMonth]});
}

async function sendDailyTask(req, res, err) {
    res.render("pages/profile", {session: req.session});
}

async function sendExplore(req, res, err) {
    res.render("pages/explore", {session: req.session, demos: demos, recipes: recipes});
}

async function sendTraining(req, res, err) {
    const topBenches = await db.collection(users).find().sort({ bench: -1 }).limit(10).toArray();
    const topDeadlifts = await db.collection(users).find().sort({ deadlift: -1 }).limit(10).toArray();
    const topSquats = await db.collection(users).find().sort({ squat: -1 }).limit(10).toArray();

    let topScores = {
        topBenches: topBenches,
        topDeadlifts: topDeadlifts,
        topSquats: topSquats
    }
    res.render("pages/training", {session: req.session, topScores: topScores});
}

async function sendLeaderboards(req, res, err) {
    const topBenches = await db.collection(users).find().sort({ bench: -1 }).limit(10).toArray();
    const topDeadlifts = await db.collection(users).find().sort({ deadlift: -1 }).limit(10).toArray();
    const topSquats = await db.collection(users).find().sort({ squat: -1 }).limit(10).toArray();

    let topScores = {
        topBenches: topBenches,
        topDeadlifts: topDeadlifts,
        topSquats: topSquats
    }
    res.render("pages/leaderboards", {session: req.session, topScores: topScores});
}

async function sendLogin(req, res, err) {
    res.render("pages/login", {session: req.session});
}

async function sendProfile(req, res, err) {
    res.render("pages/profile", {session: req.session});
    
}

async function sendDailyTask(req, res, err) {
    res.render("pages/profile", {session: req.session});
}

// POST REQUESTS
async function login(req, res, next) {
    const username = req.body.username;
    const password = req.body.password;

    // Input Validation
    let message = ``;
    let flag = false;

    if ((!username) || (username === '')) {
        message += `Invalid Username. \n`;
        flag = true;
    }
    if ((!password) || (password === '')) {
        message += `Invalid Password. \n`;
        flag = true;
    }
    
    const filter = {username: username};
    const user = await db.collection(users).findOne(filter);
    console.log(user);

    if ((!flag) && (user === null)) {
        message += `User not found. \n`;
        flag = true;
    }
    if ((!flag) && (user.password !== password)) {
        message += `Incorrect Password. \n`;
        flag = true;
    }
    if (flag) {
        res.status(400).set(`Content-Type`, `text/plain`);
        res.send(message);
        return
    }

    req.session.loggedIn = true;
    req.session.user = user;
    console.log(res);

    res.status(200).set('Content-Type', 'text/html');
    sendHome(req, res);
}

async function register(req, res, next){
    const email = req.body.email;
    const username = req.body.username;
    const password = req.body.password;

    // Input Validation
    let message = ``;
    let flag = false;
    if ((!email) || (email === '')) {
        message += `Invalid Email. \n`;
        flag = true;
    }
    if ((!username) || (username === '')) {
        message += `Invalid Username. \n`;
        flag = true;
    }
    if ((!password) || (password === '')) {
        message += `Invalid Password. \n`;
        flag = true;
    }
    
    let filter = {email: email};
    const userEmail = await db.collection(users).findOne(filter);
    console.log(userEmail)

    if ((!flag) && (userEmail)) {
        message += `E-mail already in use. \n`;
        flag = true;
    }

    filter = {username: username};
    const user = await db.collection(users).findOne(filter);

    if ((!flag) && (user)) {
        message += `Username is taken. \n`;
        flag = true;
    }
    if (flag) {
        res.status(400).set(`Content-Type`, `text/plain`);
        res.send(message);
        return
    }

    let newUser = {
        email: email,
        username: username,
        password: password
    }
    db.collection(users).insertOne(newUser);
    req.session.loggedIn = true;
    req.session.user = newUser;

    res.status(200).set('Content-Type', 'text/html');
    sendHome(req, res);
}

async function logout(req, res, next) {
    req.session.loggedIn = false;
    req.session.user = null;
    res.status(200).set('Content-Type', 'text/html');
    sendHome(req, res);
}



// ====================| MODULES + GLOBAL VARIABLES |==================== //

// ====================| MODULES + GLOBAL VARIABLES |==================== //

// ====================| MODULES + GLOBAL VARIABLES |==================== //

// ====================| MODULES + GLOBAL VARIABLES |==================== //

// ====================| MODULES + GLOBAL VARIABLES |==================== //

// ====================| MODULES + GLOBAL VARIABLES |==================== //

// ====================| MODULES + GLOBAL VARIABLES |==================== //
