'use strict';

const { v4: uuidv4 } = require('uuid');

// In-memory storage: { boardName: [threads...] }
const boards = {};

module.exports = function (app) {

  // THREADS
  app.route('/api/threads/:board')

    // create a new thread
    .post((req, res) => {
      const board = req.params.board;
      const { text, delete_password } = req.body;
      if (!text || !delete_password) return res.status(400).send('missing fields');

      const thread = {
        _id: uuidv4(),
        text,
        delete_password,
        created_on: new Date().toISOString(),
        bumped_on: new Date().toISOString(),
        reported: false,
        replies: []
      };

      boards[board] = boards[board] || [];
      boards[board].push(thread);

      // respond with thread (without sensitive fields)
      const resp = {
        _id: thread._id,
        text: thread.text,
        created_on: thread.created_on,
        bumped_on: thread.bumped_on,
        replies: []
      };
      res.json(resp);
    })

    // view 10 most recent threads with up to 3 replies each
    .get((req, res) => {
      const board = req.params.board;
      const list = (boards[board] || [])
        .slice()
        .sort((a, b) => new Date(b.bumped_on) - new Date(a.bumped_on))
        .slice(0, 10)
        .map(t => ({
          _id: t._id,
          text: t.text,
          created_on: t.created_on,
          bumped_on: t.bumped_on,
          replies: (t.replies || [])
            .slice()
            .sort((a, b) => new Date(b.created_on) - new Date(a.created_on))
            .slice(0, 3)
            .map(r => ({ _id: r._id, text: r.text, created_on: r.created_on }))
        }));
      res.json(list);
    })

    // delete a thread
    .delete((req, res) => {
      const board = req.params.board;
      const { thread_id, delete_password } = req.body;
      if (!thread_id || !delete_password) return res.status(400).send('missing fields');
      const list = boards[board] || [];
      const idx = list.findIndex(t => t._id === thread_id);
      if (idx === -1) return res.status(404).send('thread not found');
      if (list[idx].delete_password !== delete_password) return res.send('incorrect password');
      list.splice(idx, 1);
      res.send('success');
    })

    // report a thread
    .put((req, res) => {
      const board = req.params.board;
      const { thread_id } = req.body;
      if (!thread_id) return res.status(400).send('missing thread_id');
      const list = boards[board] || [];
      const thread = list.find(t => t._id === thread_id);
      if (!thread) return res.status(404).send('thread not found');
      thread.reported = true;
      res.send('reported');
    });


  // REPLIES
  app.route('/api/replies/:board')

    // create a reply
    .post((req, res) => {
      const board = req.params.board;
      const { thread_id, text, delete_password } = req.body;
      if (!thread_id || !text || !delete_password) return res.status(400).send('missing fields');
      const list = boards[board] || [];
      const thread = list.find(t => t._id === thread_id);
      if (!thread) return res.status(404).send('thread not found');
      const reply = {
        _id: uuidv4(),
        text,
        delete_password,
        created_on: new Date().toISOString(),
        reported: false
      };
      thread.replies.push(reply);
      thread.bumped_on = new Date().toISOString();

      res.json({ _id: reply._id, text: reply.text, created_on: reply.created_on });
    })

    // view a single thread with all replies
    .get((req, res) => {
      const board = req.params.board;
      const { thread_id } = req.query;
      if (!thread_id) return res.status(400).send('missing thread_id');
      const list = boards[board] || [];
      const thread = list.find(t => t._id === thread_id);
      if (!thread) return res.status(404).send('thread not found');
      const resp = {
        _id: thread._id,
        text: thread.text,
        created_on: thread.created_on,
        bumped_on: thread.bumped_on,
        replies: (thread.replies || []).map(r => ({ _id: r._id, text: r.text, created_on: r.created_on }))
      };
      res.json(resp);
    })

    // delete a reply (set text to '[deleted]')
    .delete((req, res) => {
      const board = req.params.board;
      const { thread_id, reply_id, delete_password } = req.body;
      if (!thread_id || !reply_id || !delete_password) return res.status(400).send('missing fields');
      const list = boards[board] || [];
      const thread = list.find(t => t._id === thread_id);
      if (!thread) return res.status(404).send('thread not found');
      const reply = (thread.replies || []).find(r => r._id === reply_id);
      if (!reply) return res.status(404).send('reply not found');
      if (reply.delete_password !== delete_password) return res.send('incorrect password');
      reply.text = '[deleted]';
      res.send('success');
    })

    // report a reply
    .put((req, res) => {
      const board = req.params.board;
      const { thread_id, reply_id } = req.body;
      if (!thread_id || !reply_id) return res.status(400).send('missing fields');
      const list = boards[board] || [];
      const thread = list.find(t => t._id === thread_id);
      if (!thread) return res.status(404).send('thread not found');
      const reply = (thread.replies || []).find(r => r._id === reply_id);
      if (!reply) return res.status(404).send('reply not found');
      reply.reported = true;
      res.send('reported');
    });

};
