"use strict"

/*--------------------------------------*
EXPRESSJS - How To Sell Project with Mongoose
/*--------------------------------------*/

const express=require('express')
const app=express()
require('dotenv').config()
const PORT=process.env.PORT
const HOST=process.env.HOST
const cors = require('cors');

/*--------------------------------------*/

app.use(express.json())
app.use(cors());

/*--------------------------------------*/
//! Connect to MongoDB with Mongoose:
require('./src/configs/dbConnection')

/*--------------------------------------*/

//! Authorization Middleware
app.use(require("./src/middlewares/authorization"));

/*--------------------------------------*/
//! Searching&Sorting&Pagination:
app.use(require("./src/middlewares/findSearchSortPage"));

/*--------------------------------------*/

//! Routes:
app.use('/api/user', require('./src/routes/user'))
app.use('/api/control/admin', require('./src/routes/admin'))
app.use('/api/control/auth', require('./src/routes/auth'))

/*--------------------------------------*/

//! Home Page
app.get('/', (req, res)=>{
    res.send({
        err:false,
        message:'Welcome Home',
    })
})


/*--------------------------------------*/
//! errorHandler:
app.use(require('./src/errorHandler'))

/*--------------------------------------*/
app.listen(PORT, ()=>console.log(`App is running: ${HOST}:${PORT} `))

module.exports=app
