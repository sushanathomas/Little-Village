const mongoose = require('mongoose'); //Creates a variable hat stores our imported Mongoose package. require('mongoose') - Imports th emongose package awe installed earlier. 

const connectDB = async () => {
    //
    try { //try - attempts to connect our application to MongoDB
        const conn = await mongoose.connect(process.env.DB_STRING);  
        // conn - stores the result of our database connection.
        // await - waits for MongoDB to establish a connection.
        // mongoose.connect() - connects our application to MongoDB.
        // process.env.DB_STRING - accesses our private database connection string.
        console.log(`MongoDB Connected: ${conn.connection.host}`); 
        // Displays a confirmation message when MongoDB connects successfully.
        // conn.connection.host - retrieves the hostname of our MongoDB server.
    } catch (err) { //Handles any errors that occur during the connection. err - contains infromation about our error. 
        console.log(err); // - displays the error in our terminal.
        process.exit(1); // - stops our application if the database connection fails.
    }
}; 

module.exports = connectDB;
// module.exports - makes our connectDB function available
// to other files, such as server.js.