const axios = require('axios')

const BASE = 'http://127.0.0.1:3000'

const api = axios.create({
	baseURL: BASE,
	timeout: 8000,
	proxy: false,
})

function logAxiosError(e, label) {
	if (e.response) {
		console.error(
			`${label} -> status:`,
			e.response.status,
			'data:',
			e.response.data
		)
	} else if (e.request) {
		console.error(
			`${label} -> no response from server. code:`,
			e.code || e.message
		)
	} else {
		console.error(`${label} -> error:`, e.message)
	}
}

// Task 10: async + callback-стиль
async function getAllBooks(cb) {
	try {
		const res = await api.get('/books')
		cb(null, res.data)
	} catch (err) {
		cb(err)
	}
}

// Task 11: Promises
function getByISBN(isbn) {
	return api.get(`/books/${isbn}`).then(r => r.data)
}

// Task 12: Promises
function getByAuthor(author) {
	return api
		.get(`/books/author/${encodeURIComponent(author)}`)
		.then(r => r.data)
}

// Task 13: async/await
async function getByTitle(title) {
	const res = await api.get(`/books/title/${encodeURIComponent(title)}`)
	return res.data
}

;(async () => {
	// Task 10
	await new Promise(resolve => {
		getAllBooks((err, data) => {
			console.log('Task 10 - All books:')
			if (err) logAxiosError(err, 'Task 10')
			else console.log(data)
			resolve()
		})
	})

	// Task 11
	getByISBN('1234567890')
		.then(data => console.log('Task 11 - By ISBN:', data))
		.catch(e => logAxiosError(e, 'Task 11'))

	// Task 12
	getByAuthor('John Smith')
		.then(data => console.log('Task 12 - By Author:', data))
		.catch(e => logAxiosError(e, 'Task 12'))

	// Task 13
	try {
		const byTitle = await getByTitle('Test Book')
		console.log('Task 13 - By Title:', byTitle)
	} catch (e) {
		logAxiosError(e, 'Task 13')
	}
})()
