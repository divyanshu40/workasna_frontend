import { useState, useEffect, useContext } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Header from "../components/Header";
import Navbar from "../components/Navbar";
import UserProvider from "../context/UserProvider";
import { UserContext } from "../context/UserProvider";

let tags = [
  "Node.js", "Express", "MongoDB", "Mongoose", "REST API", "JWT", "Authentication", "Authorization", 
  "React", "Redux", "Next.js", "WebSocket", "Socket.io", "MERN Stack", "CI/CD", "Docker", 
  "GitHub Actions", "Bug Tracking", "Project Management", "Task Management", "Kanban", "E-commerce", 
  "Inventory", "Stripe", "Payment Gateway", "Microservices", "GraphQL", "TypeScript", "HTML", "CSS", 
  "SASS", "Tailwind CSS", "Bootstrap", "Social Media", "Live Chat", "Portfolio", "Blog", 
  "Code Editor", "Syntax Highlighting", "Frontend", "Backend", "Full Stack", "DevOps", "Cloud", 
  "Agile", "Scrum", "Software Development"
]

const TeamOverview = ({teamDetails, setTeamDetails, tasks, todoTasksCount, inProgressTasksCount, completedTasksCount, blockedTasksCount, displayAddMembersForm, setDisplayAddMembersForm}) => {
    const { user } = useContext(UserContext);
    return (
    <div>
        <div className="row d-flex justify-content-center py-4">
            <div className="col-md-6">
                <div className="card">
                    <div className="card-body text-center">
                        <p className="fs-3 fw-medium text-center">{teamDetails?.name}</p>
                        <p className="fs-5 fw-medium text-center" style={{ color: "grey"}}>{teamDetails?.description}</p>
                        <hr/>
                        <p className="fs-4 fw-medium">Team Lead</p>
                        <div className="d-flex align-items-center justify-content-center">
                            <img src="https://placehold.co/75x75?text=Image" className="rounded-circle"/>
                            <p className="fs-5 fw-medium ms-4">{teamDetails?.members[0].name}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div className="row d-flex justify-content-center">
            <div className="col-md-6">
                <div className="card">
                    <div className="card-body">
                        <p className="fs-3 fw-medium text-center">Stats</p>
                        <hr/>
                        <div className="d-flex justify-content-between ms-5 me-5">
                            <p className="fs-5 fw-medium">Total Tasks: </p>
                            <p className="fs-5 fw-medium">{tasks?.length}</p>
                        </div>
                         <div className="d-flex justify-content-between ms-5 me-5">
                            <p className="fs-5 fw-medium">To Do Tasks: </p>
                            <p className="fs-5 fw-medium">{todoTasksCount}</p>
                        </div>
                         <div className="d-flex justify-content-between ms-5 me-5">
                            <p className="fs-5 fw-medium">In Progress Tasks: </p>
                            <p className="fs-5 fw-medium">{inProgressTasksCount}</p>
                        </div>
                         <div className="d-flex justify-content-between ms-5 me-5">
                            <p className="fs-5 fw-medium">Completed Tasks: </p>
                            <p className="fs-5 fw-medium">{completedTasksCount}</p>
                        </div>
                         <div className="d-flex justify-content-between ms-5 me-5">
                            <p className="fs-5 fw-medium">Blocked Tasks: </p>
                            <p className="fs-5 fw-medium">{blockedTasksCount}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div className="row d-flex justify-content-center py-4">
            <div className="col-md-6">
                { !displayAddMembersForm ? <div className="card">
                    <div className="card-body">
                        <p className="fs-3 fw-medium text-center">Members ({teamDetails?.members.length})</p>
                        <hr/>
                        {teamDetails?.members?.map((member) => {
                            return (
                                <div className="d-flex align-items-center py-2" key={member._id}>
                                    <img src="https://placehold.co/75x75?text=Image" className="rounded-circle"/>
                                    <p className="fs-5 fw-medium ms-4">{member.name}</p>
                                </div>
                            )
                        })}
                        {(teamDetails?.members[0]._id === user?._id) && <div className="py-2"><button className="btn btn-primary" onClick={() => setDisplayAddMembersForm(true)}>+ Add Members</button></div>}
                    </div>
                </div> : <AddMember setDisplayAddMembersForm={setDisplayAddMembersForm} teamDetails={teamDetails} setTeamDetails={setTeamDetails}/>}
            </div>
        </div>
    </div>
    )
}

const AddMember = ({setDisplayAddMembersForm, teamDetails, setTeamDetails}) => {
    const [displayInputField, setDisplayInputField] = useState([]);
    const [email, setEmail] = useState("");
    const [validationArray, setValidationArray] = useState([]);
    const [enableAdd, setEnableAdd] = useState(true);
    const [savedEmails, setSavedEmails] = useState([]);
    const navigate = useNavigate();

    const saveAndRemoveEmailHandler = (ele) => {
        if (validationArray.includes(ele)) {
            setValidationArray((prevArray) => prevArray.filter(element => element !== ele));
            setSavedEmails((prevArray) => prevArray.filter(obj => obj.id !== ele));
            setDisplayInputField((prevArray) => prevArray.filter(element => element !== ele));
        } else {
            setValidationArray((prevArray) => [...prevArray, ele]);
            setSavedEmails((prevArray) => [...prevArray, { id : ele, email: email }]);
            setEnableAdd(true);
        }
    }
    console.log(savedEmails);

    const AddMembersHandler = async () => {
        let emails = savedEmails.map(obj => obj.email);
        console.log(emails);
        try {
            let usersResponses = await Promise.all(
                emails.map(emailId =>
                    fetch(`https://workasana-backend-sigma.vercel.app/user/data?email=${emailId}`, {
                        headers: {
                            "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                        }
                    })
                )
            );
            let usersResponsesData = await Promise.all(usersResponses.map(res => res.json()));
            console.log(usersResponsesData);
            let userIds = usersResponsesData.map(obj => obj._id);
            console.log(userIds);
            let updateTeamResponse = await fetch(`https://workasana-backend-sigma.vercel.app/team/update/${teamDetails._id}`, {
                method: "POST",
                body: JSON.stringify({ $push: { members: { $each: userIds } } }),
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                }
            });
            let updateTeamResponseData = await updateTeamResponse.json();
            console.log(updateTeamResponseData);
            if (! updateTeamResponse.ok) {
                if (updateTeamResponse.status === 403) {
                    navigate("/");
                } else if (updateTeamResponse.status === 404) {
                    console.log(updateTeamResponseData.message);
                    return;
                } else if (updateTeamResponse.status === 500) {
                    console.log(updateTeamResponseData.error);
                    return;
                }
            }
            let updateUsersResponses = await Promise.all(
                userIds.map(id => 
                    fetch(`https://workasana-backend-sigma.vercel.app/user/update/${id}`, {
                        method: "POST",
                        body: JSON.stringify({ $push: { teams: teamDetails._id } }),
                        headers:{
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                        }
                    })
                )
            );
            setTeamDetails(updateTeamResponseData);
            setDisplayAddMembersForm(false);
        } catch(error) {
            console.log('Error; ', error);
        }
    }

    return (
        <div className="card">
            <div className="card-body">
                <p className="fs-3 fw-medium text-center">Add Members</p>
                <div className="col mt-4">
                    {displayInputField.map((ele) => {
                        return (
                            <div key={ele}>
                                <div className="input-group">
                                <input
                                type="text"
                                className="form-control border-black"
                                placeholder="Enter the email id of the member"
                                onChange={(event) => setEmail(event.target.value)}
                                />
                                {validationArray.includes(ele) ? <button className="btn btn-danger" onClick={() => {
                                    saveAndRemoveEmailHandler(ele)
                                }}>Remove</button> : <>{email ? <button className="btn btn-primary" onClick={() => {
                                    saveAndRemoveEmailHandler(ele);
                                }}>Save</button> : <button className="btn btn-primary" disabled>Save</button>}</>}
                                </div>
                                {validationArray.includes(ele) ? <p className="fs-5 fw-medium" style={{ color: "green"}}>Member Saved</p> : <p className="fs-5 fw-medium" style={{ color: "red"}}>Please save the email id to add more members</p>}
                            </div>
                        )
                    })}
                   {enableAdd ? <button className="btn btn-primary" onClick={() => {
                    setDisplayInputField((prevArray) => [...prevArray, Date.now()]);
                    setEmail("");
                    setEnableAdd(false);
                   }}>+</button> : <button className="btn btn-primary" disabled>+</button>}
                   <div className="py-4">
                    <button className="btn btn-secondary" onClick={() => setDisplayAddMembersForm(false)}>Cancel</button>
                    {savedEmails.length !== 0 ? <button className="btn btn-primary ms-4" onClick={AddMembersHandler}>Add Members</button> : <button className="btn btn-primary ms-4" disabled>Add Members</button>}
                   </div>
                </div>
            </div>
        </div>
    )
}
const TaskComponent = ({task}) => {
    const [taskOwners, setTaskOwners] = useState(null);
    const [backgroundColor, setBackgroundColor] = useState("")
    let taskCreationDate = new Date(task?.createdAt);
    let dueDate = new Date(taskCreationDate);
    dueDate.setDate(dueDate.getDate() + task?.timeToComplete);
    let day = String(dueDate.getDate()).padStart(2, "0");
    let month = String(dueDate.getMonth() + 1).padStart(2, "0");
    let year = String(dueDate.getFullYear());
    let formattedDate = `${day} - ${month} - ${year}`;

    useEffect(() => {
        async function fetchData() {
            let userIds = task.owners;
            try {
                let usersResponses = await Promise.all(
                    userIds.map(id => 
                        fetch(`https://workasana-backend-sigma.vercel.app/user/details/${id}`, {
                            headers: {
                                "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                            }
                        })
                    )
                );
                let usersResponsesData = await Promise.all(usersResponses.map(res => res.json()));
                setTaskOwners(usersResponsesData);
            } catch(error) {
                console.log('Error: ', error);
            }
        }
        fetchData();
    }, []);

    return (
    <Link to={`/taskDetails/${task._id}`} className="link-offset-2 link-underline link-underline-opacity-0" onMouseEnter={() => setBackgroundColor("lightblue")} onMouseLeave={() => setBackgroundColor("")}>
        <div className="row" style={{ backgroundColor: backgroundColor }}>
            <div className="col">
                <p className="fs-5 fw-medium">{task?.name}</p>
            </div>
            <div className="col">
                <p className="fs-5 fw-medium">{taskOwners?.map(owner => owner.name).join(", ")}</p>
            </div>
            <div className="col">
                {task?.status === "To Do" && <span className="badge rounded-pill bg-primary">{task?.status}</span>}
                {task?.status === "In Progress" && <span className="badge rounded-pill bg-warning">{task?.status}</span>}
                {task?.status === "Completed" && <span className="badge rounded-pill bg-success">{task?.status}</span>}
                {task?.status === "Blocked" && <span className="badge rounded-pill bg-danger">{task?.status}</span>}
            </div>
            <div className="col">
                <p className="fs-5 fw-medium">{task?.priority}</p>
            </div>
            <div className="col">
                <p className="fs-5 fw-medium">{formattedDate}</p>
            </div>
        </div>
    </Link>
    )
}

const TasksDetails = ({teamDetails, setLoading, loading, tasks, setTasks}) => {
    const { user } = useContext(UserContext);
    const [error, setError] = useState(null);
    const [filteredTasks, setFilteredTasks] = useState(null);
    const [ownersFilterValue, setOwnersFilterValue] = useState("");
    const [tagsFilterValue, setTagsFilterValue] = useState("");
    const [displayAddTaskForm, setDisplayAddTaskForm] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (teamDetails) {
        setLoading(true);
        fetch(`https://workasana-backend-sigma.vercel.app/tasks/details?team=${teamDetails._id}`, {
            headers: {
                "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
            }
        })
        .then(async(response) => {
            let data = await response.json();
            if (! response.ok) {
                if (response.status === 403) {
                    navigate("/");
                } else if (response.status === 404) {
                    throw new Error(data.message);
                } else if (response.status === 500) {
                    throw new Error("An error occured while fetching the tasks");
                }
            }
            return data;
        })
        .then((responseData) => {
            setTasks(responseData);
            setError(null);
        })
        .catch((error) => {
            setError(error.message);
            setTasks(null);
        })
        .finally(() => {
            setLoading(false);
        })
    }
    }, [teamDetails]);

    const sortHandler = (event) => {
        let sortBy = event.target.value;
        if (sortBy === "lowToHigh") {
            let tasksArray = tasks.map((task) => {
                if (task.priority === "Low") {
                    return {...task, priority: 1 }
                } else if (task.priority === "Medium") {
                    return {...task, priority: 2 }
                } else if (task.priority === "High") {
                    return {...task, priority: 3 }
                }
            });
            tasksArray.sort((task1, task2) => task1.priority - task2.priority);
            let array = tasksArray.map((task) => {
                if (task.priority === 1) {
                    return {...task, priority: "Low"}
                } else if (task.priority === 2) {
                    return {...task, priority: "Medium"}
                } else if (task.priority === 3) {
                    return {...task, priority: "High"}
                }
            });
            setTasks(array);
        } else if (sortBy === "highToLow") {
            let tasksArray = tasks.map((task) => {
                if (task.priority === "Low") {
                    return {...task, priority: 1}
                } else if (task.priority === "Medium") {
                    return {...task, priority: 2}
                } else if (task.priority === "High") {
                    return {...task, priority: 3}
                }
            });
            tasksArray.sort((task1, task2) => task2.priority - task1.priority);
            let array = tasksArray.map((task) => {
                if (task.priority === 1) {
                    return {...task, priority: "Low" }
                } else if (task.priority === 2) {
                    return {...task, priority: "Medium" }
                } else if (task.priority === 3) {
                    return {...task, priority: "High" }
                }
            });
            setTasks(array);
        } else if (sortBy === "closedFirst") {
            let tasksArray = tasks.map((task) => {
                let taskCreationDate = new Date(task.createdAt);
                let dueDate = new Date(taskCreationDate);
                dueDate.setDate(dueDate.getDate() + task.timeToComplete);
                return {...task, dueDate}
            });
            tasksArray.sort((task1, task2) => task1.dueDate - task2.dueDate);
            setTasks(tasksArray);
        } else if (sortBy === "closedLast") {
            let tasksArray = tasks.map((task) => {
                let taskCreationDate = new Date(task.createdAt);
                let dueDate = new Date(taskCreationDate);
                dueDate.setDate(dueDate.getDate() + task.timeToComplete);
                return {...task, dueDate}
            });
            tasksArray.sort((task1, task2) => task2.dueDate - task1.dueDate);
            setTasks(tasksArray);
        }
    }

    useEffect(() => {
        if (ownersFilterValue && !tagsFilterValue) {
            let filteredArray = tasks.filter(task => task.owners.includes(ownersFilterValue));
            console.log(filteredArray);
            setFilteredTasks(filteredArray);
        } else if (tagsFilterValue && !ownersFilterValue) {
            let filteredArray = tasks.filter(task => task.tags.includes(tagsFilterValue));
            setFilteredTasks(filteredArray)
        } else if (ownersFilterValue && tagsFilterValue) {
            let filteredArray = tasks.filter(task => (task.owners.includes(ownersFilterValue) && task.tags.includes(tagsFilterValue)));
            setFilteredTasks(filteredArray);
        }
    }, [ownersFilterValue, tagsFilterValue])
    console.log(filteredTasks);
    
    return (
        <>
        {! displayAddTaskForm ? <><div className="py-4">
            <div className="d-flex justify-content-between">
                <p className="fs-2 fw-medium text-light text-center">Tasks</p>
                {(teamDetails?.members[0]._id === user?._id) && <div><button className="btn btn-primary" onClick={() => setDisplayAddTaskForm(true)}>+Add Task</button></div>}
            </div>
            {loading && <div className="spinner-border text-primary position-fixed top-50 start-50"></div>}
            <div className="d-flex align-items-center">
                <p className="fs-4 fw-medium text-light">Sort By:</p>
                <div className="ms-3">
                    <input
                    type="radio"
                    className="btn btn-check"
                    name="sort"
                    id="lowToHigh"
                    value="lowToHigh"
                    onChange={sortHandler}
                    />
                    <label htmlFor="lowToHigh" className="btn btn-primary">Priority Low-High</label>
                </div>
                <div className="ms-3">
                    <input
                    type="radio"
                    className="btn btn-check"
                    name="sort"
                    id="highToLow"
                    value="highToLow"
                    onChange={sortHandler}
                    />
                    <label htmlFor="highToLow" className="btn btn-primary">Priority High-Low</label>
                </div>
                <div className="ms-3">
                    <input
                    type="radio"
                    className="btn btn-check"
                    name="sort"
                    id="closedFirst"
                    value="closedFirst"
                    onChange={sortHandler}
                    />
                    <label htmlFor="closedFirst" className="btn btn-primary">Closed First</label>
                </div>
                <div className="ms-3">
                    <input
                    type="radio"
                    className="btn btn-check"
                    name="sort"
                    id="closedLast"
                    value="closedLast"
                    onChange={sortHandler}
                    />
                    <label htmlFor="closedLast" className="btn btn-primary">Closed Last</label>
                </div>
                <div className="ms-3">
                    <label className="form-label fs-5 fw-medium text-light">Filter by Owners: <i className="bi bi-people"></i></label>
                    <select className="form-select" name="owners" onChange={(event) => {
                        setOwnersFilterValue(event.target.value);
                        setFilteredTasks(null);
                    }}>
                        <option value="">All</option>
                        {teamDetails?.members.map((member) => {
                            return (
                                <option value={member._id} key={member._id}>{member.name}</option>
                            )
                        })}
                    </select>
                </div>
                <div className="ms-3">
                    <label className="form-label fs-5 fw-medium text-light">Filter by Tags: <i className="bi bi-tags"></i></label>
                    <select className="form-select" name="tags" onChange={(event) => setTagsFilterValue(event.target.value)}>
                        <option value="">All</option>
                        {tags.map((tag) => {
                            return (
                                <option value={tag} key={tag}>{tag}</option>
                            )
                        })}
                    </select>
                </div>
            </div>
            <div className="row py-4">
                <div className="col">
                    <div className="card">
                        <div className="card-header">
                            <div className="row">
                                <div className="col">
                                    <p className="fs-4 fw-medium">Tasks</p>
                                </div>
                                <div className="col">
                                    <p className="fs-4 fw-medium">Owners</p>
                                </div>
                                <div className="col">
                                    <p className="fs-4 fw-medium">Status</p>
                                </div>
                                <div className="col">
                                    <p className="fs-4 fw-medium">Priority</p>
                                </div>
                                <div className="col">
                                    <p className="fs-4 fw-medium">Due On</p>
                                </div>
                            </div>
                        </div>
                        <div className="card-body">
                            {(tagsFilterValue || ownersFilterValue) ? <>
                              {(filteredTasks?.length === 0) && <p className="fs-5 fw-medium text-center">No tasks found</p>}
                              {filteredTasks?.map((task) => {
                                return <TaskComponent task={task}/>
                              })}
                            </> : <>
                              {(tasks?.length === 0) && <p className="fs-5 fw-medium text-center">No tasks found</p>}
                              {tasks?.map((task) => {
                                return <TaskComponent task={task}/>
                              })}
                            </>}
                        </div>
                    </div>
                </div>
            </div>
        </div></> : <AddTask 
        setDisplayAddTaskForm={setDisplayAddTaskForm}
        teamDetails={teamDetails}
        setLoading={setLoading}
        setTasks={setTasks}
        />}
        </>
    )
}

const AddTask = ({setDisplayAddTaskForm, teamDetails, setLoading, setTasks}) => {
    const { user } = useContext(UserContext);
    const [selectedOwners, setSelectedOwners] = useState([]);
    const [displayTags, setDisplayTags] = useState(false);
    const [taskData, setTaskData] = useState({
        name: "",
        project: "",
        team: teamDetails?._id,
        owners: [],
        tags: [],
        timeToComplete: "",
        status: "",
        priority: ""
    });
    const navigate = useNavigate();

    const formSubmitHandler = async (event) => {
        event.preventDefault();
        setLoading(true);
        try {
            let addedTaskResponse = await fetch(`https://workasana-backend-sigma.vercel.app/task/new`, {
                method: "POST",
                body: JSON.stringify(taskData),
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                }
            });
            let addedTasksResponseData = await addedTaskResponse.json();
            if (! addedTaskResponse.ok) {
                if (addedTaskResponse.status === 403) {
                    navigate("/");
                } else if (addedTaskResponse.status === 500) {
                    console.log(addedTasksResponseData.error);
                }
            }
            let updatedProjectResponse = await fetch(`https://workasana-backend-sigma.vercel.app/project/update/${taskData.project}`, {
                method: "POST",
                body: JSON.stringify({ $push: { tasks: addedTasksResponseData._id } }),
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                }
            });
            let filteredMembers = teamDetails.members.filter(member => ! member.projects.includes(taskData.project));
            let addProjectToUsersResponse = await Promise.all(
                filteredMembers.map(member =>
                    fetch(`https://workasana-backend-sigma.vercel.app/user/update/${member._id}`, {
                        method: "POST",
                        body: JSON.stringify({ $push: { projects: taskData.project } }),
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                        }
                    })
                )
            );
            let addTaskToUsersResponse = await Promise.all(
                taskData.owners.map(owner => 
                    fetch(`https://workasana-backend-sigma.vercel.app/user/update/${owner}`, {
                        method: "POST",
                        body: JSON.stringify({ $push: { tasks: addedTasksResponseData._id } }),
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                        }
                    })
                )
            );
            let tasksResponse = await fetch(`https://workasana-backend-sigma.vercel.app/tasks/details?team=${teamDetails._id}`, {
                headers: {
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                }
            });
            let tasksResponseData = await tasksResponse.json();
            if (!tasksResponse.ok) {
                if (tasksResponse.status === 403) {
                    navigate("/");
                } else if (tasksResponse.status === 404) {
                    console.log(tasksResponseData.message);
                } else if (tasksResponse.status === 500) {
                    console.log(tasksResponseData.error);
                }
            }
            setTasks(tasksResponseData);
            setDisplayAddTaskForm(false);
            setLoading(false);
        } catch(error) {
            console.log('Error: ', error);
        }
    }

    return (
        <div className="row justify-content-center">
            <div className="col-md-6">
                <div className="card">
                    <div className="card-body">
                        <p className="fs-3 fw-medium text-center">Add Task</p>
                        <form onSubmit={formSubmitHandler}>
                            <div className="col mt-4">
                                <label className="form-label fs-5 fw-medium">Name:</label>
                                <input
                                type="text"
                                className="form-control border-black"
                                placeholder="Enter the name of the task"
                                onChange={(event) => setTaskData((prevData) => ({
                                    ...prevData, name: event.target.value
                                }))}
                                />
                            </div>
                            <div className="col-md-6 mt-4">
                                <label className="form-label fs-5 fw-medium">Project:</label>
                                <select className="form-select" onChange={(event) => setTaskData((prevData) => ({
                                    ...prevData, project: event.target.value
                                }))}>
                                    <option value="">--Select Project--</option>
                                    {user?.projects?.map((project) => {
                                        return (
                                            <option value={project._id} key={project._id}>{project.name}</option>
                                        )
                                    })}
                                </select>
                            </div>
                            <div className="col mt-4">
                                <label className="form-label fs-5 fw-medium">Select Owners:</label>
                                {teamDetails?.members?.map((member) => {
                                    return (
                                        <div className="form-check" key={member._id}>
                                            <input
                                            type="checkbox"
                                            className="form-check-input"
                                            value={member._id}
                                            onChange={(event) => {
                                                if (event.target.checked) {
                                                    setTaskData((prevData) => ({
                                                        ...prevData, owners: [...taskData.owners, event.target.value]
                                                    }));
                                                    setSelectedOwners((prevArray) => [...prevArray, event.target.value]);
                                                } else {
                                                    setTaskData((prevData) => ({
                                                        ...prevData, owners: prevData.owners.filter(owner => owner !== event.target.value)
                                                    }));
                                                    setSelectedOwners((prevArray) => prevArray.filter(ele => ele !== event.target.value));
                                                }
                                            }}
                                            />
                                            <label className="form-check-label">{member.name}</label>
                                        </div>
                                    )
                                })}
                            </div>
                            <div className="col mt-4">
                                <div className="form-check">
                                    <input
                                    type="checkbox"
                                    className="form-check-input"
                                    onChange={(event) => {
                                        if (event.target.checked) {
                                            setDisplayTags(true);
                                        } else {
                                            setDisplayTags(false);
                                        }
                                    }}
                                    />
                                    <label className="form-check-label">Select Tags</label>
                                </div>
                            </div>
                            {displayTags && <div className="row">
                                  {tags.map((tag) => {
                                    return (
                                        <div className="col-md-3">
                                            <div className="form-check">
                                                <input
                                                type="checkbox"
                                                className="form-check-input"
                                                value={tag}
                                                onChange={(event) => {
                                                    if (event.target.checked) {
                                                        setTaskData((prevData) => ({
                                                            ...prevData, tags: [...prevData.tags, event.target.value]
                                                        }));
                                                    } else {
                                                        setTaskData((prevData) => ({
                                                            ...prevData, tags: prevData.tags.filter(ele => ele !== event.target.value)
                                                        }));
                                                    }
                                                }}
                                                />
                                                <label className="form-check-label">{tag}</label>
                                            </div>
                                        </div>
                                    )
                                  })}
                                </div>}
                                <div className="col-md-4 mt-4">
                                    <label className="form-label fs-5 fw-medium">Time To Complete:</label>
                                    <input
                                    type="text"
                                    className="form-control border-black"
                                    placeholder="Enter time to complete"
                                    onChange={(event) => setTaskData((prevData) => ({
                                        ...prevData, timeToComplete: event.target.value
                                    }))}
                                    />
                                </div>
                                <div className="col-md-4 mt-4">
                                    <label className="fs-5 fw-medium form-label">Status:</label>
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
                                        <option value="">-Select Priority--</option>
                                        <option value="High">High</option>
                                        <option value="Medium">Medium</option>
                                        <option value="Low">Low</option>
                                    </select>
                                </div>
                                <div className="py-4 d-flex">
                                    <button className="btn btn-secondary" onClick={(event) => {
                                        event.preventDefault();
                                        setDisplayAddTaskForm(false);
                                    }}>Cancel</button>
                                    <button className="btn btn-primary ms-4" type="submit">Add</button>
                                </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

const TeamDetailsPageComponents = () => {
    const { id } = useParams();
    const [teamDetails, setTeamDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [highlightedOption, setHighlightedOption] = useState("");
    const [selectedOption, setSelectedOption] = useState("Overview");
    const [tasks, setTasks] = useState(null);
    const [projects, setProjects] = useState(null);
    const [displayAddMembersForm, setDisplayAddMembersForm] = useState(false);
    const navigate = useNavigate();
    let todoTasksCount = 0;
    let inProgressTasksCount = 0;
    let completedTasksCount = 0;
    let blockedTasksCount = 0;

    todoTasksCount = tasks?.reduce((acc, curr) => curr.status === "To Do" ? acc + 1 : acc, 0);
    inProgressTasksCount = tasks?.reduce((acc, curr) => curr.status === "In Progress" ? acc + 1 : acc, 0);
    completedTasksCount = tasks?.reduce((acc, curr) => curr.status === "Completed" ? acc + 1 : acc, 0);
    blockedTasksCount = tasks?.reduce((acc, curr) => curr.status === "Blocked" ? acc + 1 : acc, 0);

    useEffect(() => {
        setLoading(true);
        fetch(`https://workasana-backend-sigma.vercel.app/team/details/${id}`, {
            headers: {
                "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
            }
        })
        .then(async(response) => {
            let data = await response.json();
            if (!response.ok) {
                if (response.status === 403) {
                    navigate("/");
                } else if (response.status === 404) {
                    throw new Error(data.message);
                } else if (response.status === 500) {
                    throw new Error(data.error);
                }
            }
            return data;
        })
        .then((responseData) => {
            setTeamDetails(responseData);
        })
        .catch((error) => {
            console.log(error.message);
        })
        .finally(() => {
            setLoading(false);
        })
    }, []);
    console.log(teamDetails);

    useEffect(() => {
        if (teamDetails) {
           fetch(`https://workasana-backend-sigma.vercel.app/tasks/details?team=${teamDetails._id}`, {
            headers: {
                "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
            }
           })
           .then(async (response) => {
            let data = await response.json();
            if (! response.ok) {
                if (response.status === 403) {
                    navigate("/");
                } else if (response.status === 404) {
                    throw new Error('Error: ', data.message);
                } else if (response.status === 500) {
                    throw new Error('Error: ', data.error);
                }
            }
            return data;
           })
           .then((responseData) => {
            setTasks(responseData);
           })
           .catch((error) => {
            console.log(error.message);
           })
        }
    }, [teamDetails]);

    return (
        <div>
            <Header/>
            <div className="row">
                <div className="col-md-2">
                    <Navbar/>
                </div>
                <div className="col bg-dark py-5">
                    <div className="container">
                        <div className="d-flex">
                            {highlightedOption === "Overview" ? <p className="text-light" style={{ fontSize: "20px", cursor: "pointer"}} onMouseLeave={() => setHighlightedOption("")} onClick={() => setSelectedOption("Overview")}>Overview</p> : <p className="text-light" onMouseEnter={() => setHighlightedOption("Overview")}>Overview</p>}
                            {highlightedOption === "Tasks" ? <p className="text-light ms-5" style={{ fontSize: "20px", cursor: "pointer"}} onMouseLeave={() => setHighlightedOption("")} onClick={() => setSelectedOption("Tasks")}>Tasks</p> : <p className="text-light ms-5" onMouseEnter={() => setHighlightedOption("Tasks")}>Tasks</p>}
                        </div>
                        <hr className="text-light"/>
                        {selectedOption === "Overview" && <TeamOverview 
                        teamDetails={teamDetails}
                        setTeamDetails={setTeamDetails} 
                        tasks={tasks} 
                        todoTasksCount={todoTasksCount}
                        inProgressTasksCount={inProgressTasksCount}
                        completedTasksCount={completedTasksCount}
                        blockedTasksCount={blockedTasksCount}
                        displayAddMembersForm={displayAddMembersForm}
                        setDisplayAddMembersForm={setDisplayAddMembersForm}
                        />}
                        {selectedOption === "Tasks" && <TasksDetails 
                        teamDetails={teamDetails} 
                        setLoading={setLoading}
                        loading={loading}
                        tasks={tasks}
                        setTasks={setTasks}
                        />}
                    </div>
                </div>
            </div>
        </div>
    )
}

const TeamDetailsPage = () => {
    return <UserProvider>
        <TeamDetailsPageComponents/>
    </UserProvider>
}

export default TeamDetailsPage