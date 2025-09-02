const express = require('express')
const bodyParser = require('body-parser')
const session = require('express-session')
const jwt = require('jsonwebtoken')

const app = express()
const PORT = 3000

// Middleware
app.use(bodyParser.json())
app.use(
	session({
		secret: 'secret_key',
		resave: true,
		saveUninitialized: true,
	})
)

let users = []

let books = {
	1234567890: {
		title: 'Test Book',
		author: 'John Smith',
		reviews: { usrname: 'Miro', text: 'Supper' }, // {username: review}
	},
}

app.post('/register', (req, res) => {
	const { username, password } = req.body
	if (users.find(u => u.username === username)) {
		return res.status(400).json({ message: 'User already exists' })
	}
	users.push({ username, password })
	return res.status(201).json({ message: 'User registered' })
})

app.post('/login', (req, res) => {
	const { username, password } = req.body
	const user = users.find(
		u => u.username === username && u.password === password
	)
	if (!user) return res.status(403).json({ message: 'Invalid credentials' })

	const accessToken = jwt.sign({ username }, 'jwt_secret_key')
	req.session.token = accessToken
	return res.json({ message: 'Logged in', token: accessToken })
})

const authenticateJWT = (req, res, next) => {
	const token = req.session.token || req.headers.authorization?.split(' ')[1]
	if (!token) return res.sendStatus(401)
	jwt.verify(token, 'jwt_secret_key', (err, user) => {
		if (err) return res.sendStatus(403)
		req.user = user
		next()
	})
}

app.get('/books', (req, res) => {
	console.log('Privet')
	return res.json(books)
})

app.get('/books/:isbn', (req, res) => {
	const book = books[req.params.isbn]
	if (!book) return res.status(404).json({ message: 'Book not found' })
	return res.json(book)
})

app.get('/books/author/:author', (req, res) => {
	const result = Object.values(books).filter(
		b => b.author === req.params.author
	)
	return res.json(result)
})

app.get('/books/title/:title', (req, res) => {
	const result = Object.values(books).filter(b => b.title === req.params.title)
	return res.json(result)
})

app.get('/books/:isbn/review', (req, res) => {
	const book = books[req.params.isbn]
	if (!book) return res.status(404).json({ message: 'Book not found' })
	return res.json(book.reviews)
})

app.put('/books/:isbn/review', authenticateJWT, (req, res) => {
	const { review } = req.body
	const isbn = req.params.isbn
	const username = req.user.username

	if (!books[isbn]) return res.status(404).json({ message: 'Book not found' })
	books[isbn].reviews[username] = review
	return res.json({ message: 'Review added/updated' })
})

app.delete('/books/:isbn/review', authenticateJWT, (req, res) => {
	const isbn = req.params.isbn
	const username = req.user.username

	if (!books[isbn] || !books[isbn].reviews[username]) {
		return res.status(404).json({ message: 'Review not found' })
	}
	delete books[isbn].reviews[username]
	return res.json({ message: 'Review deleted' })
})

app.listen(PORT, () => {
	console.log(`Hello Server is running on http://localhost:${PORT}`)
})
