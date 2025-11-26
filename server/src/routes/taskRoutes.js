const express = require('express');
const router = express.Router();
const {
    getTasks,
    setTask,
    updateTask,
    deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const { taskValidation } = require('../middleware/validator');

router.route('/').get(protect, getTasks).post(protect, taskValidation, setTask);
router.route('/:id').put(protect, taskValidation, updateTask).delete(protect, deleteTask);

module.exports = router;
