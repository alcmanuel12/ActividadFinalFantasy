const express = require("express");
const app = express();

app.set("view engine", "pug");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// "Base de datos" simulada (array en memoria)
let characters = [
    { id: 1, name: "Cloud Strife", job: "Soldier", weapon: "Buster sword", level: 25 },
    { id: 2, name: "Tifa Lockhart", job: "Fighter", weapon: "Leather gloves", level: 22 },
    { id: 3, name: "Aerith Gainsborough", job: "Mage", weapon: "Magic staff", level: 20 }
];

// --- VISTAS PUG ---

// Ruta de bienvenida
app.get("/index", (req, res) => {
    res.render("index", { title: "Welcome" });
});

// Mostrar lista de personajes
app.get("/list", (req, res) => {
    res.render("list", { title: "Character list", characters: characters });
});

// Crear personaje nuevo, mostrar formulario
app.get("/new", (req, res) => {
    res.render("new", { title: "New character" });
});

// Guardar personaje nuevo (sin validaciones)
app.post("/new", (req, res) => {
    let nuevo = {
        id: Number(req.body.id),
        name: req.body.name,
        job: req.body.job,
        weapon: req.body.weapon,
        level: Number(req.body.level)
    };
    characters.push(nuevo);
    res.redirect("/list");
});

// --- API REST ---

// Todos los personajes
app.get("/characters", (req, res) => {
    res.json(characters);
});

// Personaje por ID
app.get("/characters/:id", (req, res) => {
    let id = Number(req.params.id);
    let c = characters.find(p => p.id === id);
    if (c) {
    res.json(c);
    } else {
    res.status(404).json({ error: "Character does not exist" });
    }
});

// Nuevo personaje con validaciones simples
app.post("/characters", (req, res) => {
    let c = req.body;
    if (!c || !c.id || !c.name) {
    res.status(400).json({ error: "Missing data" });
    return;
    }
    if (characters.find(p => p.id === c.id || p.name === c.name)) {
    res.status(400).json({ error: "ID or name already exists" });
    return;
    }
    if (c.level < 1 || c.level > 99) {
    res.status(400).json({ error: "Level must be between 1 and 99" });
    return;
    }
    characters.push({ id: c.id, name: c.name, job: c.job, weapon: c.weapon, level: c.level });
    res.status(201).end();
});

// Actualizar personaje
app.put("/characters/:id", (req, res) => {
    let id = Number(req.params.id);
    let found = characters.findIndex(p => p.id === id);
    if (found === -1) {
    res.status(404).json({ error: "Character does not exist" });
    return;
    }
    let c = req.body;
    if (!c || !c.id || !c.name) {
    res.status(400).json({ error: "Missing data" });
    return;
    }
    if ((c.id !== id && characters.find(p => p.id === c.id)) || (characters.find(p => p.name === c.name && p.id !== id))) {
    res.status(400).json({ error: "ID or name already exists" });
    return;
    }
    if (c.level < 1 || c.level > 99) {
    res.status(400).json({ error: "Level must be between 1 and 99" });
    return;
    }
    characters[found] = { id: c.id, name: c.name, job: c.job, weapon: c.weapon, level: c.level };
    res.status(204).end();
});

// Borrar personaje
app.delete("/characters/:id", (req, res) => {
    let id = Number(req.params.id);
    let idx = characters.findIndex(p => p.id === id);
    if (idx === -1) {
    res.status(404).json({ error: "Character does not exist" });
    return;
    }
    characters.splice(idx, 1);
    res.status(204).end();
});

app.listen(8080, () => {
    console.log("Servidor en http://localhost:8080");
});
