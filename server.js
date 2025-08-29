import express  from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const QuoteSchema = new mongoose.Schema({
    text:{
        type:String,
        required:true,
        trim : true,
        minlength:1
    }
},{timestamps:true}); // <-- fixed option

const Quote = mongoose.model('Quote',QuoteSchema);

//get method
app.get("/",(req,res)=>{
    res.send("Hello World from Mongoose");
});

app.get("/api/quotes",async(req,res)=>{

    try{
        const quotes = await Quote.find();
        res.json(quotes);
    }catch(err){
        res.status(500).json({message:"Server Error"});
    }
});   

//post method

app.post("/api/quotes",async(req,res)=>{
    try{
        const {text} = req.body;
        if(!text || !text.trim()){ 
            return res.status(400).json({message:"Text is required"});
        }
        const created = await Quote.create({text: text.trim()})
        
        res.status(201).json(created);
    }
    catch(err){
        res.status(500).json({message:"Server Error"});
    }
});


//put method
app.put("/api/quotes/:id",async(req,res)=>{
    const {id} = req.params;
    const {text} = req.body;

    if(!mongoose.Types.ObjectId.isValid(id)){
        return res.status(400).json({message:"Invalid ID"});
    }

    if(!text || ! text.trim()){
        return res.status(400).json({message:"Text is required"});
    }
    const updated = await Quote.findByIdAndUpdate(id,{text:text.trim()},{new:true});

    if(!updated){
        return res.status(404).json({message:"Quote not found"});
    }
    res.json(updated);
});

//delte method
app.delete("/api/quotes/:id",async(req,res)=>{
    const {id} = req.params;

    if(!mongoose.Types.ObjectId.isValid(id)){
        return res.status(400).json({message:"Invalid ID"});
    }

    const deleted = await Quote.findByIdAndDelete(id);
    if(!deleted){
        return res.status(404).json({message:"Quote not found"});
    }
    res.status(204).end();
});


mongoose.connect(process.env.MONGO_URI)
.then(()=> console.log('Connected to MongoDB'))
.catch((err)=>{
    console.error('Error connecting to MongoDB',err);
    process.exit(1);
});

app.listen(PORT,()=>{
    console.log(`Server is running on http://localhost:${PORT}`);
});