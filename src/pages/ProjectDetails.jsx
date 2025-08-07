import { useEffect, useState, createContext, useContext } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import Header from "../components/Header";
import Navbar from "../components/Navbar";


const ProjectContext = createContext();
let tags = [
  "Node.js", "Express", "MongoDB", "Mongoose", "REST API", "JWT", "Authentication", "Authorization", 
  "React", "Redux", "Next.js", "WebSocket", "Socket.io", "MERN Stack", "CI/CD", "Docker", 
  "GitHub Actions", "Bug Tracking", "Project Management", "Task Management", "Kanban", "E-commerce", 
  "Inventory", "Stripe", "Payment Gateway", "Microservices", "GraphQL", "TypeScript", "HTML", "CSS", 
  "SASS", "Tailwind CSS", "Bootstrap", "Social Media", "Live Chat", "Portfolio", "Blog", 
  "Code Editor", "Syntax Highlighting", "Frontend", "Backend", "Full Stack", "DevOps", "Cloud", 
  "Agile", "Scrum", "Software Development"
]

const TaskDetails = ({task}) => {
    let taskCreationDate = new Date(task?.createdAt);
    let dueDate = new Date(taskCreationDate);
    dueDate.setDate(dueDate.getDate() + task?.timeToComplete);
    let day = String(dueDate.getDate()).padStart(2, "0");
    let month = String(dueDate.getMonth() + 1).padStart(2, "0");
    let year = String(dueDate.getFullYear());
    let formattedDate = `${day} - ${month} - ${year}`;

    const [backgroundColor, setBackgroundColor] = useState("");
    const [taskOwners, setTaskOwners] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        async function fetchData() {
            try {
                let response = await fetch(`https://workasana-backend-sigma.vercel.app/users/details?tasks=${task._id}`, {
                    headers: {
                        "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                    }
                });
                let responseData = await response.json();
                if (! response.ok) {
                   if (response.status === 403) {
                      navigate("/");
                      return;
                } else if (response.status === 404) {
                    console.log('Error: ', responseData.message);
                    return;
                } else if (response.status === 500) {
                    console.log("Error: ", responseData.error);
                    return;
                }
            }
            setTaskOwners(responseData);
            } catch(error) {
                console.log('Error: ', error);
            }
        }
        fetchData();
    }, [task]);

    return (
        <li className="list-group-item" style={{ backgroundColor: backgroundColor }} onMouseEnter={() => setBackgroundColor("lightblue")} onMouseLeave={() => setBackgroundColor("")}>
            <Link to={`/taskDetails/${task._id}`} className="link-offset-2 link-underline link-underline-opacity-0">
               <div className="row">
                <div className="col">
                    <p className="fs-5 fw-medium">{task?.name}</p>
                </div>
                <div className="col">
                    <p className="fs-5 fw-medium">{taskOwners?.map(obj => obj.name).join(", ")}</p>
                </div>
                <div className="col">
                    {task.priority === "High" && <span className="badge rounded-pill bg-danger">{task?.priority}</span>}
                    {task.priority === "Medium" && <span className="badge rounded-pill bg-warning">{task?.priority}</span>}
                    {task.priority === "Low" && <span className="badge rounded-pill bg-primary">{task?.priority}</span>}
                </div>
                <div className="col">
                    {task.status === "To Do" && <span className="badge rounded-pill bg-primary">{task?.status}</span>}
                    {task.status === "In Progress" && <span className="badge rounded-pill bg-warning">{task?.status}</span>}
                    {task.status === "Completed" && <span className="badge rounded-pill bg-success">{task?.status}</span>}
                    {task.status === "Blocked" && <span className="badge rounded-pill bg-danger">{task?.status}</span>}
                </div>
                <div className="col">
                    <p className="fs-5 fw-medium">{formattedDate}</p>
                </div>
               </div>
            </Link>
        </li>
    )
}

const ProjectDetails = () => {
    const { project, setLoading, setError, setDisplayAddTaskForm } = useContext(ProjectContext);
    const [sortTasks, setSortTasks] = useState(false);
    const [sortByPriority, setSortByPriority] = useState("");
    const [sortByDueDate, setSortByDueDate] = useState("");
    const [filteredTasks, setFilteredTasks] = useState(null);
    const [ownerFilterValue, setOwnerFilterValue] = useState("");
    const [tagFilterValue, setTagFilterValue] = useState("");
    const [filterBy, setFilterBy] = useState("");
    const [members, setMembers] = useState(null);
    const [sortedTasks, setSortedTasks] = useState(null);
    const [filterApplied, setFilterApplied] =  useState(false);
    const [projectTasks, setProjectTasks] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (project?._id) {
        fetch(`https://workasana-backend-sigma.vercel.app/users/details?projects=${project._id}`, {
            headers: {
                "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
            }
        })
        .then(async(response) => {
            let data = await response.json();
            if (response.status === 403) {
                navigate("/");
            } else if (response.status === 404) {
                throw new Error(data.message);
            } else if(response.status === 500) {
                throw new Error(data.error);
            }
            return data
        })
        .then((responseData) => {
            setMembers(responseData);
        })
        .catch((error) => {
        })
        .finally(() => {;
        })
        }
    }, [project]);


    const sortByPriorityHandler = (event) => {
        if (event.target.checked) {
            if (event.target.value === "lowToHigh") {
                setSortTasks(true);
                setProjectTasks((prev) => {
                    let tasks;
                    if (filterApplied) {
                        tasks = prev.slice();
                    } else {
                        tasks = project.tasks.slice();
                    }
                    let array = tasks.map((task) => {
                        if (task.priority === "Low") {
                            return {...task, priority: 1 }
                        } else if (task.priority === "Medium") {
                            return { ...task, priority: 2 }
                        } else if (task.priority === "High") {
                            return { ...task, priority: 3 }
                        }
                    });
                    array.sort((ele1, ele2) => ele1.priority - ele2.priority);
                    let sortedArray = array.map((ele) => {
                        if (ele.priority === 1) {
                            return { ...ele, priority: "Low" }
                        } else if (ele.priority === 2) {
                            return { ...ele, priority: "Medium" }
                        } else if (ele.priority === 3) {
                            return { ...ele, priority: "High" };
                        }
                    });
                    return sortedArray
                })
            } else if (event.target.value === "highToLow") {
                setSortTasks(true);
                setProjectTasks((prev) => {
                    let tasks;
                    if (filterApplied) {
                        tasks = prev.slice();
                    } else {
                        tasks = project.tasks.slice();
                    }
                    let array = tasks.map((task) => {
                        if (task.priority === "Low") {
                            return {...task, priority: 1 }
                        } else if (task.priority === "Medium") {
                            return { ...task, priority: 2 }
                        } else if (task.priority === "High") {
                            return { ...task, priority: 3 }
                        }
                    });
                    array.sort((ele1, ele2) => ele2.priority - ele1.priority);
                    let sortedArray = array.map((ele) => {
                        if (ele.status === 1) {
                            return { ...ele, priority: "Low" }
                        } else if (ele.priority === 2) {
                            return { ...ele, priority: "Medium" }
                        } else if (ele.priority === 3) {
                            return { ...ele, priority: "High" };
                        }
                    });
                    return sortedArray;
                })
            }
        }
    }

    const sortByDueDateHandler = (event) => {
        if (event.target.checked) {
            let tasks;
            let modifiedTasks;
            if (filterApplied) {
                 tasks = projectTasks.slice();
                 modifiedTasks = tasks.map((task) => {
                    let taskCreationDate = new Date(task.createdAt);
                    let dueDate = new Date(taskCreationDate);
                    dueDate.setDate(dueDate.getDate() + task.timeToComplete);
                    return {...task, dueDate: dueDate }
                 });
            } else {
                tasks = project.tasks.slice();
                modifiedTasks = tasks.map((task) => {
                    let taskCreationDate = new Date(task.createdAt);
                    let dueDate = new Date(taskCreationDate);
                    dueDate.setDate(dueDate.getDate() + task.timeToComplete);
                    return {...task, dueDate: dueDate }
                })
            }

            if (event.target.value === "newestFirst") {
                modifiedTasks.sort((task1, task2) => task2.dueDate - task1.dueDate);
                setSortTasks(true);
                setProjectTasks(modifiedTasks);
            } else if (event.target.value === "closedFirst") {
                modifiedTasks.sort((task1, task2) => task1.dueDate - task2.dueDate );
                setSortTasks(true);
                setProjectTasks(modifiedTasks);
            }
        }
    }

  useEffect(() => {
    const filterHandler = () => {
        if (filterBy === "owner") {
                if (!tagFilterValue) {
                    if (ownerFilterValue) {
                        setProjectTasks(project?.tasks.filter(task => task.owners.includes(ownerFilterValue)));
                    } else {
                        setFilterApplied(false);
                    }
                } else {
                    if (ownerFilterValue) {
                        setProjectTasks(project?.tasks?.filter(task => (task.owners.includes(ownerFilterValue) && task.tags.includes(tagFilterValue))));
                    } else {
                        setProjectTasks(project?.tasks?.filter(task => task.tags.includes(tagFilterValue)))
                    }
                }
        } else if (filterBy === "tag") {
                if (! ownerFilterValue) {
                    if (tagFilterValue) {
                        setProjectTasks(project?.tasks?.filter(task => task.tags.includes(tagFilterValue)));
                    } else {
                        setFilterApplied(false);
                    }
                } else {
                    if (tagFilterValue) {
                        setProjectTasks(project?.tasks?.filter(task => (task.tags.includes(tagFilterValue) && task.owners.includes(ownerFilterValue))));
                    } else {
                        setFilteredTasks(project?.tasks.filter(task => task.owners.includes(ownerFilterValue)));
                    }
                }
        }
    }
    filterHandler();
  }, [filterApplied, ownerFilterValue, tagFilterValue]);


    return (
        <div>
            <div className="d-flex justify-content-between">
                <h4 className="display-5 fw-medium text-light">{project?.name}</h4>
                <div><button className="btn btn-primary" onClick={() => setDisplayAddTaskForm(true)}>+Add Task</button></div>
            </div>
            <p className="fs-5 fw-medium text-light">{project?.description}</p>
            <div className="d-flex justify-content-between">
                <div className="d-flex mt-4">
                    <p className="fs-5 fw-medium text-light">Sort By: </p>
                    <div className="ms-3">
                        <input
                        type="radio"
                        className="btn-check"
                        id="lowToHigh"
                        name="sort"
                        value="lowToHigh"
                        onChange={sortByPriorityHandler}
                        />
                        <label className="btn btn-primary" htmlFor="lowToHigh">Priority Low-High</label>
                    </div>
                     <div className="ms-3">
                        <input
                        type="radio"
                        className="btn-check"
                        id="highToLow"
                        name="sort"
                        value="highToLow"
                        onChange={sortByPriorityHandler}
                        />
                        <label className="btn btn-primary" htmlFor="highToLow">Priority High-Low</label>
                    </div>
                    <div className="ms-3">
                        <input
                        type="radio"
                        className="btn btn-check"
                        id="newestFirst"
                        name="sort"
                        value="newestFirst"
                        onChange={sortByDueDateHandler}
                        />
                        <label className="btn btn-primary" htmlFor="newestFirst">Newest First</label>
                    </div>
                    <div className="ms-3">
                        <input
                        type="radio"
                        className="btn btn-check"
                        id="closedFirst"
                        name="sort"
                        value="closedFirst"
                        onChange={sortByDueDateHandler}
                        />
                        <label className="btn btn-primary" htmlFor="closedFirst">Closed First</label>
                    </div>
                </div>
                <div className="d-flex">
                    <div>
                        <label className="form-label fs-5 fw-medium text-light">Filter by Owners <i className="bi bi-people"></i></label>
                        <select className="form-select" name="owner"  onChange={(event) => {
                            setFilterApplied(true);
                            setOwnerFilterValue(event.target.value);
                            setFilterBy(event.target.name);
                        }}>
                            <option value="">All</option>
                            {members?.map((member) => {
                                return (
                                    <option value={member._id} key={member._id}>{member.name}</option>
                                )
                            })}
                        </select>
                    </div>
                    <div className="ms-4">
                        <label className="form-label fs-5 fw-medium text-light">Filter by Tags <i className="bi bi-tag"></i></label>
                        <select className="form-select" name="tag" onChange={(event) => {
                            setFilterApplied(true);
                            setTagFilterValue(event.target.value);
                            setFilterBy(event.target.name);
                        }}>
                            <option value="">All</option>
                            {tags.map((tag) => {
                                return (
                                    <option value={tag} key={tag}>{tag}</option>
                                )
                            })}
                        </select>
                    </div>
                </div>
            </div>
            <div className="row py-5">
                <div className="col">
                    <ul className="list-group col">
                        <li className="list-group-item">
                            <div className="row">
                                <div className="col">
                                    <p className="fs-4 fw-medium">Tasks</p>
                                </div>
                                 <div className="col">
                                    <p className="fs-4 fw-medium">Owners</p>
                                </div>
                                 <div className="col">
                                    <p className="fs-4 fw-medium">Priority</p>
                                </div>
                                 <div className="col">
                                    <p className="fs-4 fw-medium">Status</p>
                                </div>
                                 <div className="col">
                                    <p className="fs-4 fw-medium">Due On</p>
                                </div>
                            </div>
                        </li>
                        {(!sortTasks && !filterApplied) && <div>
                           {project?.tasks.map((task) => {
                            return <TaskDetails task={task} key={task._id}/>
                        })}    
                        </div>}
                        {(filterApplied || sortTasks) && <div>
                              {projectTasks?.map((task) => {
                                return <TaskDetails task={task} key={task._id}/>
                              })}
                            </div>}
                    </ul>
                </div>
            </div>
        </div>
    )
}

const AddTaskForm = () => {
    const navigate = useNavigate()
    const { setDisplayAddTaskForm, setLoading, project, setError, setProject } = useContext(ProjectContext);
    const [taskOwners, setTaskOwners] = useState(null);
    const [selectedMembers, setSelectedMembers] = useState([]);
    const [displayMembers, setDisplayMembers] = useState(false);
    const[user, setUser] = useState(null);
    const [displayTags, setDisplayTags] = useState(false);
    const [taskData, setTaskData] = useState({
        name: "",
        project: project._id,
        owners: [],
        team: "",
        tags: [],
        timeToComplete: "",
        status: "",
        priority: ""
    })

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            try {
                let response = await fetch("https://workasana-backend-sigma.vercel.app/user/details", {
                    headers: {
                        "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                    }
                });
                let responseData = await response.json();
                if (! response.ok) {
                    if (response.status === 403) {
                        navigate("/");
                    } else if (response.status === 404) {
                        console.log(responseData.message);
                        return;
                    } else if (response.status === 500) {
                        console.log(responseData.error);
                    }
                }
                setUser(responseData);
                setLoading(false);
            } catch(error) {
                console.log('Error: ', error);
            }
        }
        fetchData();
    }, []);

    const teamSelectHandler = async (event) => {
        let teamId = event.target.value;
        let response = await fetch(`https://workasana-backend-sigma.vercel.app/team/details/${teamId}`, {
            headers: {
                "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
            }
        });
        let responseData = await response.json();
        if (! response.ok) {
            if (response.status === 403) {
                navigate("/");
            } else if (response.status === 404) {
                console.log(responseData.message);
                return;
            } else if (response.status === 500) {
                console.log(responseData.error);
            }
        }
        setTaskOwners(responseData.members);
        setTaskData((prevData) => ({
            ...prevData, team: teamId
        }));
    }

    const formSubmitHandler = async (event) => {
        event.preventDefault();
        setLoading(true);
        try {
            let addedTaskResponse = await fetch("https://workasana-backend-sigma.vercel.app/task/new", {
                method: "POST",
                body: JSON.stringify(taskData),
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                }
            });
            let addedTaskResponseData = await addedTaskResponse.json();
            if (! addedTaskResponse.ok) {
                if (addedTaskResponse.status === 403) {
                    navigate("/");
                } else {
                    console.log(addedTaskResponseData.error);
                }
            }
            let updatedProjectResponse = await fetch(`https://workasana-backend-sigma.vercel.app/project/update/${project._id}`, {
                method: "POST",
                body: JSON.stringify({ $push: { tasks: addedTaskResponseData._id } }),
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                }
            });
            let updatedProjectResponseData = await updatedProjectResponse.json();
            if (! updatedProjectResponse.ok) {
                if (updatedProjectResponse.status === 403) {
                    navigate("/");
                } else if (updatedProjectResponse.status === 404) {
                    console.log(updatedProjectResponse.message);
                } else if (updatedProjectResponse.status === 500) {
                    console.log(updatedProjectResponseData.error);
                }
            }
            let updateUsersResponses = await Promise.all(
                selectedMembers.map(member => 
                    fetch(`https://workasana-backend-sigma.vercel.app/user/update/${member}`, {
                        method: "POST",
                        body: JSON.stringify({ $push: { tasks: addedTaskResponseData._id } }),
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                        }
                    })
                )
            );
            let projectMembersResponse = await fetch(`https://workasana-backend-sigma.vercel.app/users/details?projects=${project._id}`, {
                headers: {
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                }
            });
            let projectMembersResponseData = await projectMembersResponse.json();
            let projectMemberIds = projectMembersResponseData.map(obj => obj._id);
            let filteredMembers = selectedMembers.filter(ele => ! projectMemberIds.includes(ele));
            if (filteredMembers.length > 0) {
                let membersUpdatingResponses = await Promise.all(
                    filteredMembers.map(member => 
                        fetch(`https://workasana-backend-sigma.vercel.app/user/update/${member}`, {
                            method: "POST",
                            body: JSON.stringify({ $push: { projects: project._id } }),
                            headers: {
                                "Content-Type": "application/json",
                                "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                            }
                        })
                    )
                )
            }
            setProject(updatedProjectResponseData);
            setDisplayAddTaskForm(false);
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
                        <p className="fs-3 fw-medium text-center">Add Task</p>
                        <form onSubmit={formSubmitHandler}>
                            <div className="mt-4">
                                <label className="fs-5 fw-medium">Name: </label>
                                <input
                                type="text"
                                className="form-control border-black"
                                onChange={(event) => setTaskData((prevData) => ({
                                    ...prevData, name: event.target.value
                                }))}
                                />
                            </div>
                            <div className="mt-4 col-md-4">
                                <label className="form-label fs-5 fw-medium">Team:</label>
                                <select className="form-select" onChange={teamSelectHandler}>
                                    <option value="">--Select Team--</option>
                                    {user?.teams?.map((team) => {
                                        return (
                                            <option value={team._id} key={team._id}>{team.name}</option>
                                        )
                                    })}
                                </select>
                            </div>
                            <div className="col mt-4 form-check">
                                <input
                                type="checkbox"
                                className="form-check-input border-black"
                                onChange={(event) => {
                                    if (event.target.checked) {
                                        setDisplayMembers(true);
                                    } else {
                                        setDisplayMembers(false);
                                    }
                                }}
                                />
                                <label className="form-check-label fs-5 fw-medium">Select Members</label>
                            </div>
                            {displayMembers && <div className="col mt-4">
                                   {taskOwners?.map((owner) => {
                                    return (
                                        <div className="form-check">
                                            <input
                                            type="checkbox"
                                            className="form-check-input border-black"
                                            value={owner._id}
                                            onChange={(event) => {
                                                if (event.target.checked) {
                                                    setSelectedMembers((prevArray) => [...prevArray, event.target.value]);
                                                    setTaskData((prevData) => ({
                                                        ...prevData, owners: [...prevData.owners, event.target.value]
                                                    }));
                                                } else {
                                                    setSelectedMembers((prevArray) => prevArray.filter(ele => ele !== event.target.value));
                                                    setTaskData((prevData) => ({
                                                        ...prevData, owners: prevData.owners.filter(ele => ele !== event.target.value)
                                                    }))
                                                }
                                            }}
                                            />
                                            <label className="form-check-label fs-5 fw-normal">{owner.name}</label>
                                            <br/>
                                        </div>
                                    )
                                   })}
                                </div>}
                                <div className="col mt-4 form-check">
                                    <input
                                    type="checkbox"
                                    className="form-check-input border-black"
                                    onChange={(event) => {
                                        if (event.target.checked) {
                                            setDisplayTags(true);
                                        } else {
                                            setDisplayTags(false)
                                        }
                                    }}
                                    />
                                    <label className="form-check-label fs-5 fw-medium">Select Tags</label>
                                </div>
                                {displayTags && <div className="col mt-4">
                                      <div className="row">
                                        {tags.map((tag) => {
                                            return (
                                                <div className="col-md-3" key={tag}>
                                                    <div className="form-check">
                                                        <input
                                                        type="checkbox"
                                                        className="form-check-input border-black"
                                                        value={tag}
                                                        onChange={(event) => {
                                                            if (event.target.checked) {
                                                                setTaskData((prevData) => ({
                                                                    ...prevData, tags: [...prevData.tags, event.target.value]
                                                                }))
                                                            } else {
                                                                setTaskData((prevData) => ({
                                                                    ...prevData, tags: prevData.tags.filter(ele => ele !== event.target.value)
                                                                }))
                                                            }
                                                        }}
                                                        />
                                                        <label className="form-check-label fw-normal">{tag}</label>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                      </div>
                                    </div>}
                                    <div className="col-md-4 mt-4">
                                        <label className="fs-5 fw-medium form-label">Time to Complete:</label>
                                        <input
                                        type="text"
                                        className="form-control border-black"
                                        onChange={(event) => setTaskData((prevData) => ({
                                            ...prevData, timeToComplete: event.target.value
                                        }))}
                                        />
                                    </div>
                                    <div className="col-md-4 mt-4">
                                        <label className="form-label fs-5 fw-medium">Status:</label>
                                        <select className="form-select" onChange={(event) => setTaskData((prevData) => ({
                                            ...prevData, status: event.target.value
                                        }))}>
                                            <option value="">--Select Status--</option>
                                            <option value="To Do">To Do</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Completed">Completed</option>
                                            <option value="Blocked">Blocked</option>
                                        </select>
                                    </div>
                                    <div className="col-md-4 mt-4">
                                        <label className="form-label fs-5 fw-medium">Priority:</label>
                                        <select className="form-select" onChange={(event) => setTaskData((prevData) => ({
                                            ...prevData, priority: event.target.value
                                        }))}>
                                            <option value="">--Select Priority--</option>
                                            <option value="High">High</option>
                                            <option value="Medium">Medium</option>
                                            <option value="Low">Low</option>
                                        </select>
                                    </div>
                                    <div className="py-4 d-flex">
                                        <button className="btn btn-secondary" onClick={(event) => {
                                            event.preventDefault();
                                            setDisplayAddTaskForm(false)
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

const ProjectDetailsPageComponents = ({children}) => {
    const [loading, setLoading] = useState(true);
    const { id } = useParams();
    const [project, setProject] = useState(null);
    const [error, setError] = useState(null);
    const [displayAddTaskForm, setDisplayAddTaskForm] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        setLoading(true);
        fetch(`https://workasana-backend-sigma.vercel.app/project/details/${id}`, {
            headers: {
                "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
            }
        })
        .then( async(response) => {
            let data = await response.json();
            if (! response.ok) {
                if (response.status === 403) {
                    navigate("/");
                } else if(response.status === 404) {
                    throw new Error(data.message);
                } else if (response.status === 500) {
                    throw new Error(data.error);
                }
            }
            return data;
        })
        .then((responseData) => {
            setProject(responseData);
            setError(null);
        })
        .catch((error) => {
            setError(error.message);
        })
        .finally(() => {
            setLoading(false);
        })
    }, []);

    return (
        <ProjectContext.Provider value={{
            project,
            setProject,
            loading,
            setLoading,
            error,
            setError,
            setDisplayAddTaskForm
        }}>
            <Header/>
            <div className="row">
                <div className="col-md-2">
                    <Navbar/>
                </div>
                <div className="col bg-dark py-5">
                    <div className="container">
                        {loading && <div className="spinner-border text-primary position-fixed start-50 top-50"></div>}
                        { (!loading && error) && <p className="fs-4 fw-medium position-fixed start-50 top-50 text-light">{error}</p>}
                        { (!loading && !error && !displayAddTaskForm) && [children]}
                        {(displayAddTaskForm) && <AddTaskForm/>}
                    </div>
                </div>
            </div>
        </ProjectContext.Provider>
    )
}

const ProjectDetailsPage = () => {
    return (
        <ProjectDetailsPageComponents>
            <ProjectDetails/>
        </ProjectDetailsPageComponents>
    )
}

export default ProjectDetailsPage