import { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../context/UserProvider";
import UserProvider from "../context/UserProvider";
import { DashboardContext } from "../pages/Dashboard";

let tags = [
  "Node.js", "Express", "MongoDB", "Mongoose", "REST API", "JWT", "Authentication", "Authorization", 
  "React", "Redux", "Next.js", "WebSocket", "Socket.io", "MERN Stack", "CI/CD", "Docker", 
  "GitHub Actions", "Bug Tracking", "Project Management", "Task Management", "Kanban", "E-commerce", 
  "Inventory", "Stripe", "Payment Gateway", "Microservices", "GraphQL", "TypeScript", "HTML", "CSS", 
  "SASS", "Tailwind CSS", "Bootstrap", "Social Media", "Live Chat", "Portfolio", "Blog", 
  "Code Editor", "Syntax Highlighting", "Frontend", "Backend", "Full Stack", "DevOps", "Cloud", 
  "Agile", "Scrum", "Software Development"
]


const AddTaskForm = () => {
    const { user, setUser, setLoading, setError, loading, error } = useContext(UserContext);
    const { setDisplayAddTaskForm} = useContext(DashboardContext);
    const [taskData, setTaskData] = useState({
        name: "",
        project: "",
        team: "",
        owners: [],
        tags: [],
        timeToComplete: "",
        status: "",
        priority: ""
    });
    const [teamMembers, setTeamMembers] = useState(null);
    const [selectedMemberDetails, setSelectedMemberDetails] = useState([]);
    const [displayTeamMembers, setDisplayTeamMembers] = useState(false);
    const [project, setProject] = useState(null);
    const [displayTags, setDisplayTags] = useState(false);
    const navigate = useNavigate();

    

    const selectProjectHandler = (event) => {
        let projectId = event.target.value;
        fetch(`https://workasana-backend-sigma.vercel.app/project/details/${projectId}`, {
            headers: {
                "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
            }
        })
        .then( async (response) => {
            let data = await response.json();
            if (! response.ok) {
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
            setProject(responseData);
            setTaskData((prevData) => ({
                ...prevData, project: projectId
            }))
            setError(null)
        })
        .catch((error) => {
            setError(error.message);
        })
    }

    const selectTeamHandler = (event) => {
        let teamId = event.target.value;
        fetch(`https://workasana-backend-sigma.vercel.app/team/details/${teamId}`, {
            headers: {
                "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
            }
        })
        .then( async(response) => {
            let data = await response.json();
            if (! response.ok) {
                if (response.status === 403) {
                    navigate("/");
                } else if (response.status === 404) {
                    throw new Error(data.message);
                } else if (response.status === 500) {
                    throw new Error(data.error)
                }
            }
            return data;
        })
        .then((responseData) => {
            setTaskData((prevData) => ({
                ...prevData, team: teamId
            }));
            setTeamMembers(responseData.members);
        })
        .catch((error) => {
            console.log(error);
        })
    }

    const membersCheckboxHandler = (event) => {
        if (event.target.checked) {
            let memberId = event.target.value;
            fetch(`https://workasana-backend-sigma.vercel.app/user/details/${memberId}`, {
                headers: {
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                }
            })
            .then(async (response) => {
                let data = await response.json();
                if (! response.ok) {
                    if (response.status === 403) {
                        navigate("/");
                    } else {
                        throw new Error(data.message);
                    }
                }
                return data;
            })
            .then((responseData) => {
                setSelectedMemberDetails((prevArray) => [...prevArray, responseData]);
                setTaskData((prevData) => ({
                    ...prevData, owners: [...prevData.owners, memberId]
                }));
            })
            .catch((error) => {
                console.log(error.message);
            })
        } else {
            setTaskData((prevData) => ({
                ...prevData, owners: prevData.owners.filter(ele => ele !== event.target.value)
            }));
            setSelectedMemberDetails((prevArray) => prevArray.filter(obj => obj._id !== event.target.value));
        }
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
                    setError(addedTaskResponseData.error);
                    return;
                }
            }
            let updatedUsersResponses = await Promise.all(
                taskData.owners.map(id => 
                    fetch(`https://workasana-backend-sigma.vercel.app/user/update/${id}`, {
                        method: "POST",
                        body: JSON.stringify({ $push: { tasks: addedTaskResponseData._id } }),
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                        }
                    })
                )
            );
            let updatedUsersResponsesData = await Promise.all(updatedUsersResponses.map(res => res.json()));
            let updatedProjectResponse = await fetch(`https://workasana-backend-sigma.vercel.app/project/update/${project._id}`, {
                method: "POST",
                body: JSON.stringify({ tasks: [...project.tasks, addedTaskResponseData._id] }),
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
                    setError(updatedProjectResponseData.message)
                } else if (updatedProjectResponse.status === 500) {
                    setError(updatedProjectResponseData.error);
                }
            }
            let filteredMembers = selectedMemberDetails.filter(member => !member.projects.includes(project._id));
            let updatedMembersResponses = await Promise.all(
                filteredMembers.map(member => 
                    fetch(`https://workasana-backend-sigma.vercel.app/user/update/${member._id}`, {
                        method: "POST",
                        body: JSON.stringify({ $push: { projects: project._id } }),
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                        }
                    })
                )
            );
            let updatedMembersResponsesData = await Promise.all(updatedMembersResponses.map(res => res.json()));
            
            let response = await fetch("https://workasana-backend-sigma.vercel.app/user/details", {
                headers: {
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                }
            });
            if (! response.ok) {
                navigate("/");
                return;
            }
            let responseData = await response.json();
            setUser(responseData);
            setDisplayAddTaskForm(false);
            setLoading(false);
        } catch(error) {
            console.log('Error: ', error);
        }
    }
    console.log(taskData);

    return (
        <div className="d-flex justify-content-center">
            <div className="col-md-6">
                <div className="card">
                    <div className="card-body">
                        <p className="fs-4 fw-medium text-center">Add New Task</p>
                        <form onSubmit={formSubmitHandler}>
                            <div className="col">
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
                            <div className="col-md-4 mt-4">
                                <label className="form-label fs-5 fw-medium">Project</label>
                                <select className="form-select" onChange={selectProjectHandler}>
                                    <option value="">--Select Project--</option>
                                    {user?.projects?.map((project) => {
                                        return (
                                            <option value={project._id} key={project._id}>{project.name}</option>
                                        )
                                    })}
                                </select>
                            </div>
                            <div className="col-md-4 mt-4">
                                <label className="form-label fs-5 fw-medium">Team:</label>
                                <select className="form-select" onChange={selectTeamHandler}>
                                    <option value="">--Select Team--</option>
                                    {user?.teams?.map((team) => {
                                        return (
                                            <option value={team._id} key={team._id}>{team.name}</option>
                                        )
                                    })}
                                </select>
                            </div>
                            <div className="col-md-4 mt-4">
                                <div className="form-check">
                                    <input
                                    type="checkbox"
                                    className="form-check-input"
                                    onChange={(event) => {
                                        if (event.target.checked) {
                                            setDisplayTeamMembers(true);
                                        } else {
                                            setDisplayTeamMembers(false);
                                        }
                                    }}
                                    />
                                    <label className="form-check-label fs-5 fw-medium">Select Members</label>
                                </div>
                            </div>
                            <div className="col-md-2 mt-4">
                                {displayTeamMembers && <div>
                                       {teamMembers?.map((obj) => {
                                        return (
                                            <div className="form-check" key={obj._id}>
                                                <input
                                                type="checkbox"
                                                className="form-check-input border-black"
                                                value={obj._id}
                                                onChange={membersCheckboxHandler}
                                                />
                                                <label className="form-check-label fs-5 fw-medium">{obj.name}</label>
                                                <br/>
                                            </div>
                                        )
                                       })}
                                    </div>}
                            </div>
                            <div className="col mt-4">
                                <div className="form-check">
                                    <input
                                    type="checkbox"
                                    className="form-check-input border-black"
                                    onChange={(event) => {
                                        if (event.target.checked) {
                                            setDisplayTags(true);
                                        } else {
                                            setDisplayTags(false);
                                        }
                                    }}
                                    />
                                    <label className="form-check-label fs-5 fw-medium">Select Tags</label>
                                </div>
                            </div>
                            {displayTags && <div className="mt-4 col">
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
                                                    <label className="form-check-label fw-medium">{tag}</label>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>}
                            <div className="col-md-4 mt-2">
                                <label className="form-label fs-5 fw-medium">Time to Complete:</label>
                                <input
                                type="text"
                                className="form-control border-black"
                                placeholder="Enter the time to complete"
                                onChange={(event) => setTaskData((prevData) => ({
                                    ...prevData, timeToComplete: event.target.value
                                }))}
                                />
                            </div>
                            <div className="col-md-4">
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
                                    <option value="">-- Select Priority--</option>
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
                                <button className="btn btn-primary ms-5" type="submit">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

const AddTaskFormPage = () => {
    return (
        <UserProvider>
            <AddTaskForm/>
        </UserProvider>
    )
}

export default AddTaskFormPage