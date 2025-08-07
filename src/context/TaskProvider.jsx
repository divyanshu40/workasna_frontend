import { useState, useEffect, createContext } from "react";

const TaskContext = createContext();

const TaskProvider = ({children}) => {
    const [tasks, setTasks] = useState(null);
    const [loading, setLoading] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        setLoading(true);
        fetch("https://workasana-backend-sigma.vercel.app/tasks", {
            headers: {
                "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
            }
        })
        .then( async (response) => {
            let data = await response.json();
            if (! response.ok) {
                throw new Error(data);
            }
            return data;
        })
        .then((responseData) => {
            setTasks(responseData);
            setError(null);
        })
        .catch((error) => {
            console.log('Error: ', error);
            setError(error);
            setTasks(null);
        })
        .finally(() => {
            setLoading(false);
        })
    }, []);

    return (
        <TaskContext.Provider value={{
            tasks,
            setTasks,
            loading,
            setLoading,
            error,
            setError
        }}>
            {children}
        </TaskContext.Provider>
    )
}

export default TaskProvider;
export { TaskContext };