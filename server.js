const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'contacts.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function readContacts() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([]));
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeContacts(contacts) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(contacts, null, 2));
}

app.get('/api/contacts', (req, res) => {
  res.json(readContacts());
});

app.post('/api/contacts', (req, res) => {
  const { name, email, phone } = req.body;
  if (!name || name.trim() === '') {
    return res.status(400).json({ error: 'Name is required' });
  }
  const contacts = readContacts();
  const newContact = {
    id: Date.now().toString(),
    name: name.trim(),
    email: email ? email.trim() : '',
    phone: phone ? phone.trim() : '',
  };
  contacts.push(newContact);
  writeContacts(contacts);
  res.status(201).json(newContact);
});

app.delete('/api/contacts/:id', (req, res) => {
  const contacts = readContacts();
  const index = contacts.findIndex(c => c.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Contact not found' });
  }
  const [deleted] = contacts.splice(index, 1);
  writeContacts(contacts);
  res.json(deleted);
});

app.listen(PORT, () => {
  console.log(`Contacts App running at http://localhost:${PORT}`);
});
