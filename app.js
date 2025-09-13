const express = require("express");
const { connectToDb, getDb } = require("./db");
const { ObjectId } = require('mongodb')

// init app & middleware
const app = express();

// ✅ must be BEFORE your routes
app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); // optional, for form data


// db connection
let db

connectToDb((err) => {
  if (err) {
    console.log(" error while db connection");
    console.log(err);
    return;
  }
  app.listen(3000, () => {
    console.log("listening on port 3000");
  });

  db = getDb()
});

// routes
app.get("/books", (req, res) => {
   
    const page = req.query.p || 0
    const booksPerPage = 3


    let books = []

    db.collection('books')
    .find()
    .sort({author : 1})
    .skip(page * booksPerPage )
    .limit(booksPerPage)
    .forEach(book => books.push(book))
    .then(() => {
        res.status(200).json(books)
    })
    .catch(()=>
    res.status(500).json({error : 'Could not fetch the documents'}))
});


app.get('/books/:id',(req,res) => {
   
    if(!ObjectId.isValid(req.params.id)){
        res.status(400).json({error: 'Invalid id'})
        return
    }

    db.collection('books')
    .findOne({_id: new ObjectId(req.params.id)})
    .then(doc => {
        res.status(200).json(doc)
    })
    .catch(() => {
        res.status(500).json({error: 'Could not fetch the document'})
    })
})

app.post('/books', (req,res) => {

    const book = req.body;
    console.log(`book : ${req.body}`)
    if (!book || typeof book !== "object") {
      return res.status(400).json({ error: "Request body must be JSON" });
    }
    db.collection('books')
    .insertOne(book)
    .then(result => {
        res.status(201).json(result)
    })
    .catch((err)=>{
        console.log(err)
        res.status(500).json({error: `Could not create document `})
    })

})


app.post('/books/generate', (req,res) => {

    let book = req.body;
  
    if (!book || typeof book !== "object") {
      return res.status(400).json({ error: "Request body must be JSON" });
    }

    const baseAuthor = book.author || 'Author';
    const count = 10000; // or parseInt(req.query.count, 10) || 10

    const books = [];
    for (let i = 0; i < count; i++) {
      const doc = { ...book, author: `${baseAuthor}${i}` }; // fresh copy
      delete doc._id;                                       // ensure new _id
      books.push(doc);
    }
    db.collection('books')
    .insertMany(books)
    .then(result => {
        res.status(201).json(result)
    })
    .catch((err)=>{
        console.log(err)
        res.status(500).json({error: `Could not create document `})
    })

})
app.delete('/books/:id',(req,res) =>{
 
    if(!ObjectId.isValid(req.params.id)){
        res.status(400).json({error: 'Invalid id'})
        return
    }

    db.collection('books')
    .deleteOne({_id: new ObjectId(req.params.id)})
    .then(doc => {
        res.status(200).json(doc)
    })
    .catch(() => {
        res.status(500).json({error: 'Could not delete'})
    })

})

app.patch('/books/:id',(req,res)=>{
    const updates = req.body

    console.log(updates)
    if(!ObjectId.isValid(req.params.id)){
        res.status(400).json({error: 'Invalid id'})
        return
    }


    db.collection('books')
    .updateOne({_id: new ObjectId(req.params.id)}, {$set: updates })
    .then(doc => {
        res.status(200).json(doc)
    })
    .catch(() => {
        res.status(500).json({error: 'Could not delete'})
    })


})