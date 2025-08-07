import { useState, useEffect, useContext, createContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import UserProvider from "../context/UserProvider";
import { UserContext } from "../context/UserProvider";
import AddProjectForm from "../components/AddProject";
import AddTaskFormPage from "../components/AddTask";
import Header from "../components/Header";

const DashboardContext = createContext();


// Component to render project report
const ProjectsOverview = () => {
    const { user } = useContext(UserContext);
    const [toDoProjects, setToDoProjects] = useState(null);
    const [inProgressProjects, setInProgressProjects] = useState(null);
    const [completedProjects, setCompletedProjects] = useState(null)
    const [blockedProjects, setBlockedProjects] = useState(null);

    useEffect(() => {
        setToDoProjects(user?.projects?.filter(project => project.status === "To Do"));
        setInProgressProjects(user?.projects?.filter(project => project.status === "In Progress"));
        setCompletedProjects(user?.projects?.filter(project => project.status === "Completed"));
        setBlockedProjects(user?.projects?.filter(project => project.status === "Blocked"));
    }, [user]);

    return (
        <div className="row g-4">
            <p className="fs-2 fw-medium text-light">My Projects</p>
            <div className="col">
                <div className="card bg-light">
                    <div className="card-body">
                        <div className="d-flex">
                            <i className="bi bi-pencil-fill" style={{ fontSize: "30px", color: "blue"}}></i>
                            <div>
                                <p className="fs-5 fw-medium ms-4">To Do Projects</p>
                                <p className="fs-4 fw-medium ms-4">{toDoProjects?.length}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
             <div className="col">
                <div className="card bg-light">
                    <div className="card-body">
                        <div className="d-flex">
                            <i className="bi bi-clock" style={{ fontSize: "30px", color: "purple"}}></i>
                            <div>
                                <p className="fs-5 fw-medium ms-4">In-Progress Projects</p>
                                <p className="fs-4 fw-medium ms-4">{inProgressProjects?.length}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
             <div className="col">
                <div className="card bg-light">
                    <div className="card-body">
                        <div className="d-flex">
                            <i className="bi bi-check2-circle" style={{ fontSize: "30px", color: "green"}}></i>
                            <div>
                                <p className="fs-5 fw-medium ms-4">Completed Projects</p>
                                <p className="fs-4 fw-medium ms-4">{completedProjects?.length}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
             <div className="col">
                <div className="card bg-light">
                    <div className="card-body">
                        <div className="d-flex">
                            <i className="bi bi-x-circle" style={{ fontSize: "30px", color: "red"}}></i>
                            <div>
                                <p className="fs-5 fw-medium ms-4">Blocked Projects</p>
                                <p className="fs-4 fw-medium ms-4">{blockedProjects?.length}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

// component that renders project card component
const ProjectCard = ({obj}) => {
    const [backGroundColor, setbackGroundColor] = useState("");
    return (
        <div className="card" style={{ backgroundColor: backGroundColor }} onMouseEnter={() => setbackGroundColor("lightblue")} onMouseLeave={() => setbackGroundColor("")}>
            <div className="card-body">
                {obj.status === "In Progress" && <span className="badge rounded-pill text-bg-warning position-relative">{obj.status}</span>}
                {obj.status === "To Do" && <span className="badge rounded-pill text-bg-primary fw-medium">{obj.status}</span>}
                {obj.status === "Completed" && <span className="badge rounded-pill text-bg-success position-relative">{obj.status}</span>}
                {obj.status === "Blocked" && <span className="badge rounded-pill text-bg-danger position-relative">{obj.status}</span>}
                <p className="fs-3 fw-medium">{obj.name}</p>
                <p className="fs-5 fw-normal">{obj.description}</p>
            </div>
        </div>
    )
}

// component that renders the projects of the user
const DisplayProjects = () => {
    const { user, loading, error } = useContext(UserContext);
    const {setDisplayAddProjectForm} = useContext(DashboardContext);
    const [filterElement, setFilterElement] = useState("");
    const [filteredProjects, setFilteredProjects] = useState(null);

    useEffect(() => {
        setFilteredProjects(user?.projects?.filter(project => project.status === filterElement));
    }, [filterElement]);

    return (
        <div className="position-relative py-4">
            {loading && <div className="spinner-border text-primary position-absolute top-50 start-50 translate-middle"></div>}
            <div className="d-flex justify-content-between">
                <div className="col-md-2">
                    <label className="form-label fs-4 fw-medium text-light">Filter by Status:</label>
                    <select className="form-select" onChange={(event) => setFilterElement(event.target.value)}>
                        <option value="">All</option>
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Blocked">Blocked</option>
                    </select>
                </div>
                <div>
                    <button className="btn btn-primary" onClick={() => setDisplayAddProjectForm(true)}>+ Add New Project</button>
                </div>
            </div>
            {error && <p className="fs-4 fw-medium text-light text-center">{error.message}</p>}
            {(!loading && !filterElement && user?.projects?.length === 0) && <p className="fs-4 fw-medium text-center text-light">No projects found</p>}
            {(!loading && filterElement && filteredProjects?.length === 0) && <p className="fs-4 fw-medium text-center text-light">No projects found</p>}
            {(!loading && !filterElement) && <div className="row">
               {user?.projects?.map((obj) => {
                return (
                    <div className="col-md-4 mt-4" key={obj._id}>
                        <Link to={`/projectDetails/${obj._id}`} className="link-offset-2 link-underline link-underline-opacity-0"><ProjectCard obj={obj}/></Link>
                    </div>
                )
               })}    
            </div>}
            {(!loading && filterElement) && <div>
                  {filteredProjects?.map((obj) => {
                    return (
                        <div className="col-md-4 py-2" key={obj._id}>
                            <Link to={`/projectDetails/${obj._id}`} className="link-offset-2 link-underline link-underline-opacity-0"><ProjectCard obj={obj}/></Link>
                        </div>
                    )
                  })}
                </div>}
        </div>
    )
}

// component responsible for rendering tasks overview
const TasksOverview = () => {
    const { user } = useContext(UserContext);
    const [todoTasks, setToDoTasks] = useState(null);
    const [inProgressTasks, setInProgresTasks] = useState(null);
    const [completedTasks, setCompletedTasks] = useState(null);
    const [blockedTasks, setBlockedTasks] = useState(null);
    const [filterElement, setFilterElement] = useState("");

    useEffect(() => {
        setToDoTasks(user?.tasks?.filter(task => task.status === "To Do"));
        setInProgresTasks(user?.tasks?.filter(task => task.status === "In Progress"));
        setCompletedTasks(user?.tasks?.filter(task => task.status === "Completed"));
        setBlockedTasks(user?.tasks?.filter(task => task.status === "Blocked"));
    }, [user]);

    return (
        <div className="mt-4">
            <p className="fs-2 fw-medium text-light">My Tasks</p>
            <div className="row my-2">
                <div className="col">
                    <div className="card">
                        <div className="card-body">
                            <div className="d-flex">
                                <i className="bi bi-pencil-fill" style={{ color: "blue", fontSize: "30px"}}></i>
                                <div className="ms-4">
                                    <p className="fs-5 fw-medium">To Do Tasks</p>
                                    <p className="fs-4 fw-medium">{todoTasks?.length}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col">
                    <div className="card">
                        <div className="card-body">
                            <div className="d-flex">
                                <i className="bi bi-clock" style={{ color: "purple", fontSize: "30px"}}></i>
                                <div className="ms-4">
                                    <p className="fs-5 fw-medium">In Progress Tasks</p>
                                    <p className="fs-4 fw-medium">{inProgressTasks?.length}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col">
                    <div className="card">
                        <div className="card-body">
                            <div className="d-flex">
                                <i className="bi bi-check2-circle" style={{ color: "green", fontSize: "30px"}}></i>
                                <div className="ms-4">
                                    <p className="fs-5 fw-medium">Completed Tasks</p>
                                    <p className="fs-4 fw-medium">{completedTasks?.length}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col">
                    <div className="card">
                        <div className="card-body">
                            <div className="d-flex">
                                <i className="bi bi-x-circle" style={{ color: "red", fontSize: "30px"}}></i>
                                <div className="ms-4">
                                    <p className="fs-5 fw-medium">Blocked Tasks</p>
                                    <p className="fs-4 fw-medium">{blockedTasks?.length}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

// component that renders the task card 
const TaskCard = ({obj}) => {
    const [task, setTask] = useState(null);
    const [backgroundColor, setBackgroundColor] = useState("");
    const navigate = useNavigate();
    
    let taskCreatedDate = new Date(obj?.createdAt);
    let dueDate = new Date(taskCreatedDate);
    dueDate.setDate(dueDate.getDate() + obj?.timeToComplete);
    let day = String(dueDate.getDate()).padStart(2, "0");
    let month = String(dueDate.getMonth() + 1).padStart(2, "0");
    let year = String(dueDate.getFullYear());
    let formattedDate = `${day} - ${month} - ${year}`;

    useEffect(() => {
        fetch(`https://workasana-backend-sigma.vercel.app/task/details/${obj._id}`, {
            headers: {
                "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
            }
        })
        .then((response) => {
            if (! response.ok) {
                navigate("/");
            }
            return response.json();
        })
        .then((responseData) => {
            setTask(responseData);
        })
        .catch((error) => {
            console.log('Error: ', error);
        })
    }, [obj]);
    
    return (
        <div className="card" style={ { backgroundColor: backgroundColor }} onMouseEnter={() => setBackgroundColor("lightblue")} onMouseLeave={() => setBackgroundColor("")}>
            <div className="card-body">
                {obj.status === "To Do"  && <span className="badge rounded-pill bg-primary">{obj.status}</span>}
                {obj.status === "In Progress"  && <span className="badge rounded-pill bg-warning">{obj.status}</span>}
                {obj.status === "Completed"  && <span className="badge rounded-pill bg-success">{obj.status}</span>}
                {obj.status === "Blocked"  && <span className="badge rounded-pill bg-danger">{obj.status}</span>}
            </div>
            <p className="fs-3 fw-medium">{obj.name}</p>
            <p className="fs-5 fw-medium">{obj.description}</p>
            <p className="fs-5 fw-medium" style={{ color: "grey"}}>Due Date: {formattedDate}</p>
            <p className="fs-5 fw-medium">Assigned To: {task?.owners?.map(obj => obj.name).join(", ")}</p>
        </div>
    )
}

// component that renders tasks of the user
const DisplayTasks = () => {
    const { user } = useContext(UserContext);
    const { setDisplayAddTaskForm } = useContext(DashboardContext);
    const [filterElement, setFilterElement] = useState("");
    const [filteredTasks, setFilteredTasks] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(false);
    }, [user, filterElement]);

    useEffect(() => {
        setFilteredTasks(user?.tasks?.filter(task => task.status === filterElement));
    }, [filterElement]);

    return (
    <div>
        <div className="d-flex justify-content-between mt-4">
            <div className="col-md-2">
                <label className="form-label fs-4 fw-medium text-light">Filter by Status:</label>
                <select className="form-select" onChange={(event) => setFilterElement(event.target.value)}>
                    <option value="">All</option>
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Blocked">Blocked</option>
                </select>
            </div>
            <div><button className="btn btn-primary" onClick={() => setDisplayAddTaskForm(true)}>+ Add New Task</button></div>
        </div>
        {loading && <div className="spinner-border text-primary position-fixed top-50 start-50"></div>}
        {(!loading && user?.tasks.length === 0) && <p className="fs-4 fw-medium text-light text-center">No tasks found</p>}
        {(filterElement && !loading) ? <div className="row py-4">
            {filteredTasks?.map((obj) => {
                return (
                    <div className="col-md-4" key={obj._id}>
                        <Link to={`/taskDetails/${obj._id}`} className="link-offset-2 link-underline link-underline-opacity-0"><TaskCard obj={obj}/></Link>
                    </div>
                )
            })}
        </div> : <div className="row mt-4">
              {user?.tasks?.map((obj) => {
                return (
                    <div className="col-md-4 py-4" key={obj._id}>
                        <Link to={`/taskDetails/${obj._id}`} className="link-offset-2 link-underline link-underline-opacity-0"><TaskCard obj={obj}/></Link>
                    </div>
                )
              })}
            </div>}
    </div>
    )
}  

// component responsible to display dashboard page
const DisplayDashboardPage = ({children}) => {
    const [loading, setLoading] = useState(true);
    const [displayAddProjectForm, setDisplayAddProjectForm] = useState(false);
    const [displayAddTaskForm, setDisplayAddTaskForm] = useState(false);

    useEffect(() => {
        setLoading(false);
    }, []);

    return (
        <DashboardContext.Provider value={{
            setDisplayAddProjectForm,
            setDisplayAddTaskForm
        }}>
            {loading && <div className="spinner-border text-primary position-fixed top-50 start-50"></div>}
            <Header/>
            <div className="row">
                <div className="col-md-2">
                    <Navbar/>
                </div>
                <div className="col bg-dark py-5">
                    <div className="container">
                        { (!loading && !displayAddProjectForm && !displayAddTaskForm) && [children]}
                        {displayAddProjectForm && <AddProjectForm/>}
                        {displayAddTaskForm && <AddTaskFormPage/>}
                    </div>
                </div>
            </div>
        </DashboardContext.Provider>
    )
}


const DisplayDashboardPageComponents= () => {
    return (
        <DisplayDashboardPage>
            <UserProvider>
                <ProjectsOverview/>
                <DisplayProjects/>
                <TasksOverview/>
                <DisplayTasks/>
            </UserProvider>
        </DisplayDashboardPage>
    )
}

export default DisplayDashboardPageComponents
export { DashboardContext }