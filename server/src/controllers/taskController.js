const Task = require('../models/Task');
const { getCache, setCache, deleteCache } = require('../config/redis');

// @desc    Get tasks
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const status = req.query.status; // Optional status filter

        // Build query
        const query = { user: req.user.id };
        if (status) {
            query.status = status;
        }

        // Create cache key
        const cacheKey = `tasks:${req.user.id}:${page}:${limit}:${status || 'all'}`;

        // Try to get from cache
        const cached = await getCache(cacheKey);
        if (cached) {
            return res.status(200).json(cached);
        }

        // Execute query with pagination
        const tasks = await Task.find(query)
            .sort({ createdAt: -1 }) // Most recent first
            .skip(skip)
            .limit(limit)
            .lean(); // Use lean() for better performance

        const total = await Task.countDocuments(query);

        const result = {
            tasks,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        };

        // Cache for 5 minutes
        await setCache(cacheKey, result, 300);

        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Set task
// @route   POST /api/tasks
// @access  Private
const setTask = async (req, res) => {
    try {
        if (!req.body.title || !req.body.description) {
            res.status(400);
            throw new Error('Please add a title and description');
        }

        const task = await Task.create({
            title: req.body.title,
            description: req.body.description,
            status: req.body.status,
            user: req.user.id,
        });

        // Invalidate user's task cache
        await deleteCache(`tasks:${req.user.id}:*`);

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
    try {
        // Single query with user check - optimized
        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, user: req.user.id }, // Combined query
            req.body,
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({ message: 'Task not found or unauthorized' });
        }

        // Invalidate user's task cache
        await deleteCache(`tasks:${req.user.id}:*`);

        res.status(200).json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
    try {
        // Single query with user check - optimized
        const task = await Task.findOneAndDelete({ 
            _id: req.params.id, 
            user: req.user.id 
        });

        if (!task) {
            return res.status(404).json({ message: 'Task not found or unauthorized' });
        }

        // Invalidate user's task cache
        await deleteCache(`tasks:${req.user.id}:*`);

        res.status(200).json({ id: req.params.id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getTasks,
    setTask,
    updateTask,
    deleteTask,
};
