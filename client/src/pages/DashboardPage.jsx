import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Trash2, Plus, CheckCircle, Circle, LogOut } from 'lucide-react';

export default function DashboardPage() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [newTask, setNewTask] = useState({ title: '', description: '' });
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        const userData = localStorage.getItem('user');
        if (userData) {
            setUser(JSON.parse(userData));
        }

        fetchTasks();
    }, [navigate]);

    const fetchTasks = async () => {
        try {
            const res = await api.get('/tasks');
            setTasks(res.data);
        } catch (error) {
            console.error('Failed to fetch tasks', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        setIsCreating(true);
        try {
            const res = await api.post('/tasks', newTask);
            setTasks([...tasks, res.data]);
            setNewTask({ title: '', description: '' });
        } catch (error) {
            console.error('Failed to create task', error);
        } finally {
            setIsCreating(false);
        }
    };

    const handleDeleteTask = async (id) => {
        try {
            await api.delete(`/tasks/${id}`);
            setTasks(tasks.filter((task) => task._id !== id));
        } catch (error) {
            console.error('Failed to delete task', error);
        }
    };

    const handleToggleStatus = async (task) => {
        try {
            const newStatus = task.status === 'completed' ? 'pending' : 'completed';
            const res = await api.put(`/tasks/${task._id}`, {
                ...task,
                status: newStatus,
            });
            setTasks(tasks.map((t) => (t._id === task._id ? res.data : t)));
        } catch (error) {
            console.error('Failed to update task', error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
    };

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <nav className="bg-white dark:bg-gray-800 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                                Task Dashboard
                            </h1>
                        </div>
                        <div className="flex items-center space-x-4">
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                Welcome, {user?.name}
                            </span>
                            <Button variant="outline" onClick={handleLogout} size="sm">
                                <LogOut className="h-4 w-4 mr-2" />
                                Logout
                            </Button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Create Task Form */}
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm sticky top-8">
                            <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                                Create New Task
                            </h2>
                            <form onSubmit={handleCreateTask} className="space-y-4">
                                <Input
                                    label="Title"
                                    value={newTask.title}
                                    onChange={(e) =>
                                        setNewTask({ ...newTask, title: e.target.value })
                                    }
                                    required
                                    placeholder="Task title"
                                />
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Description
                                    </label>
                                    <textarea
                                        className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 border-gray-300 dark:border-gray-700 focus-visible:ring-blue-500"
                                        value={newTask.description}
                                        onChange={(e) =>
                                            setNewTask({ ...newTask, description: e.target.value })
                                        }
                                        required
                                        placeholder="Task description"
                                    />
                                </div>
                                <Button type="submit" className="w-full" isLoading={isCreating}>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Task
                                </Button>
                            </form>
                        </div>
                    </div>

                    {/* Task List */}
                    <div className="lg:col-span-2 space-y-4">
                        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                            Your Tasks
                        </h2>
                        {tasks.length === 0 ? (
                            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700">
                                <p className="text-gray-500 dark:text-gray-400">
                                    No tasks yet. Create one to get started!
                                </p>
                            </div>
                        ) : (
                            tasks.map((task) => (
                                <div
                                    key={task._id}
                                    className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm transition-all hover:shadow-md border border-transparent hover:border-gray-200 dark:hover:border-gray-700 group"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start space-x-4">
                                            <button
                                                onClick={() => handleToggleStatus(task)}
                                                className={`mt-1 transition-colors ${task.status === 'completed'
                                                        ? 'text-green-500'
                                                        : 'text-gray-400 hover:text-gray-600'
                                                    }`}
                                            >
                                                {task.status === 'completed' ? (
                                                    <CheckCircle className="h-6 w-6" />
                                                ) : (
                                                    <Circle className="h-6 w-6" />
                                                )}
                                            </button>
                                            <div>
                                                <h3
                                                    className={`text-lg font-medium ${task.status === 'completed'
                                                            ? 'text-gray-500 line-through'
                                                            : 'text-gray-900 dark:text-white'
                                                        }`}
                                                >
                                                    {task.title}
                                                </h3>
                                                <p className="text-gray-500 dark:text-gray-400 mt-1">
                                                    {task.description}
                                                </p>
                                                <span
                                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-3 ${task.status === 'completed'
                                                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                                            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                                                        }`}
                                                >
                                                    {task.status}
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteTask(task._id)}
                                            className="text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
