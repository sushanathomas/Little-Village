const express = require('express'); //import express 
const router = express.Router(); //create a router that let us organize routes in a separate file. 
const donationsController = require('../controllers/donations');
const upload = require('../middleware/multer');

//MAIN ROUTES // GET ROUTES 
    // HOME ROUTES
//defines the route directly on your Express application. 
router.get('/', (req, res) => { 
    res.render('index'); //Renders to the index.ejs template.  
}); 

    //BROWSE ROUTE
    
// Display all available donations on the marketplace.
router.get('/browse', donationsController.getDonations);

    //DISPLAYS IN OUR DONATION FORM
router.get('/donate', (req, res) => {
    res.render('donate'); 
}); 

    // POSTS ROUTES
//Processes the submitted donation form. 
router.post(
    '/donate',
    upload.single('image'),
    donationsController.createDonation
);




module.exports = router; 