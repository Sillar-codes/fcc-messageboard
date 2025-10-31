const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function() {
	let threadId = null;
	let replyId = null;
	const board = 'testboard';

	test('Creating a new thread: POST /api/threads/{board}', function(done) {
		chai.request(server)
			.post('/api/threads/' + board)
			.send({ text: 'test thread', delete_password: 'pass' })
			.end(function(err, res) {
				assert.equal(res.status, 200);
				assert.property(res.body, '_id');
				assert.property(res.body, 'text');
				threadId = res.body._id;
				done();
			});
	});

	test('Viewing the 10 most recent threads with 3 replies each: GET /api/threads/{board}', function(done) {
		chai.request(server)
			.get('/api/threads/' + board)
			.end(function(err, res) {
				assert.equal(res.status, 200);
				assert.isArray(res.body);
				const found = res.body.find(t => t._id === threadId);
				assert.isObject(found);
				assert.property(found, 'replies');
				done();
			});
	});

	test('Deleting a thread with the incorrect password: DELETE /api/threads/{board}', function(done) {
		chai.request(server)
			.delete('/api/threads/' + board)
			.send({ thread_id: threadId, delete_password: 'wrong' })
			.end(function(err, res) {
				assert.equal(res.status, 200);
				assert.equal(res.text, 'incorrect password');
				done();
			});
	});

	test('Reporting a thread: PUT /api/threads/{board}', function(done) {
		chai.request(server)
			.put('/api/threads/' + board)
			.send({ thread_id: threadId })
			.end(function(err, res) {
				assert.equal(res.status, 200);
				assert.equal(res.text, 'reported');
				done();
			});
	});

	test('Creating a new reply: POST /api/replies/{board}', function(done) {
		chai.request(server)
			.post('/api/replies/' + board)
			.send({ thread_id: threadId, text: 'test reply', delete_password: 'rpass' })
			.end(function(err, res) {
				assert.equal(res.status, 200);
				assert.property(res.body, '_id');
				replyId = res.body._id;
				done();
			});
	});

	test('Viewing a single thread with all replies: GET /api/replies/{board}', function(done) {
		chai.request(server)
			.get('/api/replies/' + board)
			.query({ thread_id: threadId })
			.end(function(err, res) {
				assert.equal(res.status, 200);
				assert.property(res.body, 'replies');
				const found = res.body.replies.find(r => r._id === replyId);
				assert.isObject(found);
				done();
			});
	});

	test('Deleting a reply with the incorrect password: DELETE /api/replies/{board}', function(done) {
		chai.request(server)
			.delete('/api/replies/' + board)
			.send({ thread_id: threadId, reply_id: replyId, delete_password: 'wrong' })
			.end(function(err, res) {
				assert.equal(res.status, 200);
				assert.equal(res.text, 'incorrect password');
				done();
			});
	});

	test('Deleting a reply with the correct password: DELETE /api/replies/{board}', function(done) {
		chai.request(server)
			.delete('/api/replies/' + board)
			.send({ thread_id: threadId, reply_id: replyId, delete_password: 'rpass' })
			.end(function(err, res) {
				assert.equal(res.status, 200);
				assert.equal(res.text, 'success');

				// verify reply text changed to [deleted]
				chai.request(server)
					.get('/api/replies/' + board)
					.query({ thread_id: threadId })
					.end(function(err2, res2) {
						const found = res2.body.replies.find(r => r._id === replyId);
						assert.equal(found.text, '[deleted]');
						done();
					});
			});
	});

	test('Reporting a reply: PUT /api/replies/{board}', function(done) {
		// create another reply to report
		chai.request(server)
			.post('/api/replies/' + board)
			.send({ thread_id: threadId, text: 'to report', delete_password: 'r2' })
			.end(function(err, res) {
				const newReplyId = res.body._id;
				chai.request(server)
					.put('/api/replies/' + board)
					.send({ thread_id: threadId, reply_id: newReplyId })
					.end(function(err2, res2) {
						assert.equal(res2.status, 200);
						assert.equal(res2.text, 'reported');
						done();
					});
			});
	});

	test('Deleting a thread with the correct password: DELETE /api/threads/{board}', function(done) {
		// create a thread to delete so we don't remove the primary used in other tests
		chai.request(server)
			.post('/api/threads/' + board)
			.send({ text: 'delete me', delete_password: 'delpass' })
			.end(function(err, res) {
				const tid = res.body._id;
				chai.request(server)
					.delete('/api/threads/' + board)
					.send({ thread_id: tid, delete_password: 'delpass' })
					.end(function(err2, res2) {
						assert.equal(res2.status, 200);
						assert.equal(res2.text, 'success');
						done();
					});
			});
	});

});
