// dotenv - loads our private environment variables.
// config() - configures dotenv to read our .env file.
// path - specifies the location of our .env file.
require('dotenv').config({ path: './config/.env' }); 

const express = require('express'); // this imports our express package. 
const app = express(); //this creates my application for when we store it in the app-variable. 
const mainRoutes = require('./routes/main'); //require() - imports from another file. './routes/main' - this points to your routes/main.js file. and mainRoutes - stores the router we exported using module.exports. 
const connectDB = require('./config/database'); 

connectDB(); //Connect to MOngoDB (executes our DB connection function)


const PORT = process.env.PORT || 8500; //(PORT))-creates a variables to store our server's port number. (process.env.PORT)-this check for whether a port has been provided through an environment variable, for when we deploy to Render. (||) means OR. so it's saying OR if process.env.port doesn't have a usable value, javascript uses 8500. (8500)- is our default port for local use for development. 


//app.set() - configures the settings for express. 'view engine' - tells express which template to use. 'ejs' - allows us to render enj files containing HTML and dynamic data from MongoDB. 
app.set('view engine', 'ejs'); 
 //Middleware
app.use(express.static('public')); //The middleware tells Express where to find my CSS, images, and frontend JavaScript Files. 

// Registers middleware in Express to parse data submitted through an HTML form.
// extended: true allows Express to parse more complex form data, including nested objects.
// The parsed information submitted by the user becomes accessible through req.body.
app.use(express.urlencoded({ extended: true }));

app.use('/', mainRoutes); //Tells Express to use our mainRoutes router. ('/') is the starting path for our main routes. mainRoutes contains the routes imported from routes/main.js

 


//Starts Sever - Begin listenin for request.
app.listen(PORT, () => { //app.listen starts our express server and PORT is telling express which port to run on(8500). [() => {}]-is callback function that runs once the server starts listening. 
   console.log(`Little Village's server is running on port ${PORT}`); // this is message that will display in our terminal to know if the server is running. 
})