import Navbar from "../components/Navbar";
import Header from "../components/Header";
import { UserContext } from "../context/UserProvider";
import UserProvider from "../context/UserProvider";
import { useState, useEffect, createContext, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import EditProjectPage from "../components/EditProject";

const DisplayComponentsContext = createContext();

const ProjectCard = (({project}) => {
    const [backGroundColor, setBackGroundColor] = useState("");

    return (
        <Link to={`/projectDetails/${project._id}`} className="link-offset-2 link-underline link-underline-opacity-0">
            <div className="card" onMouseEnter={() => setBackGroundColor("lightblue")} onMouseLeave={() => setBackGroundColor("")}>
                <div className="card-body" style={{ backgroundColor: backGroundColor }}>
                    {project.status === "To Do" && <span className="badge rounded-pill bg-primary">{project.status}</span>}
                    {project.status === "In Progress" && <span className="badge rounded-pill bg-warning">{project.status}</span>}
                    {project.status === "Completed" && <span className="badge rounded-pill bg-success">{project.status}</span>}
                    {project.status === "Blocked" && <span className="badge rounded-pill bg-danger">{project.status}</span>}
                    <div className="d-flex justify-content-between">
                        <p className="fs-3 fw-medium">{project.name}</p>
                        <p className="fs-4 fw-medium">Total Tasks: {project.tasks.length}</p>
                    </div>
                    <p className="fs-5 fw-medium">{project.description}</p>
                </div>
            </div>
        </Link>
    )
})

const DisplayProjects = () => {
    const { user, setUser } = useContext(UserContext);
    const { setLoading, setDisplayEditProjectForm, setUpdatedProject, setDisplayAddProjectForm } = useContext(DisplayComponentsContext);
    const navigate = useNavigate();

    const projectDeleteHandler = async (projectId) => {
        setLoading(true);
        try {
            let deletedProjectResponse = await fetch(`https://workasana-backend-sigma.vercel.app/project/delete/${projectId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                }
            })
            let deletedProjectResponseData = await deletedProjectResponse.json();
            if (! deletedProjectResponse.ok) {
                if (deletedProjectResponse.status === 403) {
                    navigate("/");
                } else if (deletedProjectResponse.status === 404) {
                    console.log(deletedProjectResponseData.message);
                    setLoading(false);
                    return;
                } else if (deletedProjectResponse.status === 500) {
                    console.log(deletedProjectResponseData.error);
                    setLoading(false);
                    return;
                }
            }
            let tasksDeletingResponse = await fetch(`https://workasana-backend-sigma.vercel.app/tasks/delete/many`, {
                method: "POST",
                body: JSON.stringify({ project: projectId }),
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                }
            });
            let tasksDeletingResponseData = await tasksDeletingResponse.json();
            if (! tasksDeletingResponse.ok) {
                if (tasksDeletingResponse.status === 403) {
                    navigate("/");
                } else {
                    console.log(tasksDeletingResponseData.error);
                    setLoading(false);
                    return;
                }
            }
            let tasksIds = deletedProjectResponseData.tasks;
            let updatedUsersResponse = await fetch("https://workasana-backend-sigma.vercel.app/users/update/many", {
                method: "POST",
                body: JSON.stringify({
                    filter: { projects: projectId },
                    update: {
                        $pull: {
                            projects: projectId,
                            tasks: { $in: tasksIds}
                        }
                    }
                }),
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                }
            });
            let updatedUsersResponseData = await updatedUsersResponse.json();
            if (!updatedUsersResponse.ok) {
                if (updatedUsersResponse.status === 403) {
                    navigate("/");
                } else {
                    console.log(updatedUsersResponseData.error);
                    setLoading(false);
                    return;
                }
            }
            let response = await fetch("https://workasana-backend-sigma.vercel.app/user/details", {
                headers: {
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                }
            });
            let responseData = await response.json();
            if (! response.ok) {
                if (response.status === 403) {
                    navigate("/");
                } else{
                    console.log(responseData.message || responseData.error);
                    setLoading(false);
                    return
                }
            }
            setUser(responseData);
            setLoading(false);
        } catch(error) {
            console.log("Error: ", error);
        }
    }

    return (
        <div>
            <div className="d-flex justify-content-between">
                <p className="fs-2 fw-medium text-light">Projects</p>
                <div><button className="btn btn-primary" onClick={() => setDisplayAddProjectForm(true)}>+Add Project</button></div>
            </div>
            {user?.projects?.map((project) => {
                return (
                    <div className="row d-flex align-items-center py-2" key={project._id}>
                        <div className="col-md-10">
                            <ProjectCard project={project}/>
                        </div>
                        <div className="col ms-5">
                            <i className="bi bi-pencil text-light" style={{ fontSize: "30px", cursor: "pointer"}} title="Edit" onClick={()=> {
                                setDisplayEditProjectForm(true);
                                setUpdatedProject(project);
                            }}></i>
                            <i className="bi bi-trash text-light ms-4" style={{ fontSize: "30px", cursor: "pointer"}} title="Delete" onClick={() => {
                                projectDeleteHandler(project._id)
                            }}></i>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}

const AddProjectForm = () => {
    const {displayAddProjectForm, setDisplayAddProjectForm, setLoading } = useContext(DisplayComponentsContext);
    const { setUser } = useContext(UserContext);
    const navigate = useNavigate();
    const [projectData, setProjectData] = useState({
        name: "",
        description: "",
        status: ""
    });

    const formSubmitHandler = async (event) => {
        event.preventDefault();
        setLoading(true);
        try {
            let addedProjectResponse = await fetch("https://workasana-backend-sigma.vercel.app/projects/new", {
                method: "POST",
                body: JSON.stringify(projectData),
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                }
            });
            let addedProjectResponseData = await addedProjectResponse.json();
            if (! addedProjectResponse.ok) {
                if (addedProjectResponse.status === 403) {
                    navigate("/");
                } else if (addedProjectResponse.status === 500) {
                    console.log(addedProjectResponseData.error);
                }
            }
            let updatedUserResponse = await fetch("https://workasana-backend-sigma.vercel.app/user/update", {
                method: "POST",
                body: JSON.stringify({ $push: { projects: addedProjectResponseData._id } }),
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                }
            });
            let updatedUserResponseData = await updatedUserResponse.json();
            if (!updatedUserResponse.ok) {
                if (updatedUserResponse.status === 403) {
                    navigate("/");
                } else if (updatedUserResponse.status === 500) {
                    console.log(updatedUserResponseData.error);
                }
            }
            setUser(updatedUserResponseData);
            setDisplayAddProjectForm(false);
            setLoading(false);
        } catch(error) {
            console.log('Error: ', error);
        }
    }

    return (
        <div className="row d-flex justify-content-center">
            <div className="col-md-6">
                <div className="card">
                    <div className="card-body">
                        <p className="fs-3 fw-medium">Add Project</p>
                        <form onSubmit={formSubmitHandler}>
                            <div className="col mt-4">
                                <label className="form-label fs-5 fw-medium">Name:</label>
                                <input
                                type="text"
                                className="form-control border-black"
                                placeholder="Enter name of the project"
                                onChange={(event) => setProjectData((prevData) => ({
                                    ...prevData, name: event.target.value
                                }))}
                                />
                            </div>
                            <div className="col mt-4">
                                <label className="form-label fs-5 fw-medium">Description:</label>
                                <textarea 
                                className="form-control border-black"
                                rows={5}
                                cols={50}
                                placeholder="Enter description of the project"
                                onChange={(event) => setProjectData((prevData) => ({
                                    ...prevData, description: event.target.value
                                }))}
                                ></textarea>
                            </div>
                            <div className="col-md-4 mt-4">
                                <label className="form-label fs-5 fw-medium">Status:</label>
                                <select className="form-select" onChange={(event) => setProjectData((prevData) => ({
                                    ...prevData, status: event.target.value
                                }))}>
                                    <option value="">--Select Status--</option>
                                    <option value="To Do">To Do</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Blocked">Blocked</option>
                                </select>
                            </div>
                            <div className="d-flex py-4">
                                <button className="btn btn-secondary" onClick={(event) => {
                                    event.preventDefault();
                                    setDisplayAddProjectForm(false);
                                }}>Cancel</button>
                                <button className="btn btn-primary ms-5" type="submit">Add</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

const DisplayComponents = ({children}) => {
    const [loading, setLoading] = useState(true);
    const [displayEditProjectForm, setDisplayEditProjectForm] = useState(false);
    const [displayAddProjectForm, setDisplayAddProjectForm] = useState(false);
    const [updatedProject, setUpdatedProject] = useState(null);
     useEffect(() => {
        setLoading(false);
     }, []);

    return (
        <DisplayComponentsContext.Provider value={{loading, 
        setLoading, 
        updatedProject, 
        setUpdatedProject,
        displayEditProjectForm,
        setDisplayEditProjectForm,
        setDisplayAddProjectForm
        }}>
            <Header/>
            <div className="row">
                <div className="col-md-2">
                    <Navbar/>
                </div>
                <div className="col bg-dark py-5">
                    <div className="container">
                        {loading && <div className="spinner-border text-primary position-fixed top-50 start-50"></div>}
                        { (! loading && !displayEditProjectForm && !displayAddProjectForm) && [children]}
                        { (!loading && displayEditProjectForm) && <EditProjectPage/>}
                        {(!loading && displayAddProjectForm) && <AddProjectForm/>}
                    </div>
                </div>
            </div>
        </DisplayComponentsContext.Provider>
    )
}

const DisplayProjectsPage = () => {
    return (
        <UserProvider>
            <DisplayComponents>
                <DisplayProjects/>
            </DisplayComponents>
        </UserProvider>
    )
}

export default DisplayProjectsPage
export {DisplayComponentsContext}