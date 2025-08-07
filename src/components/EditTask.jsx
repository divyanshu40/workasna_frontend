import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { TaskPageContext } from "../pages/Tasks";
import { UserContext } from "../context/UserProvider";

let tags = [
  "Node.js", "Express", "MongoDB", "Mongoose", "REST API", "JWT", "Authentication", "Authorization", 
  "React", "Redux", "Next.js", "WebSocket", "Socket.io", "MERN Stack", "CI/CD", "Docker", 
  "GitHub Actions", "Bug Tracking", "Project Management", "Task Management", "Kanban", "E-commerce", 
  "Inventory", "Stripe", "Payment Gateway", "Microservices", "GraphQL", "TypeScript", "HTML", "CSS", 
  "SASS", "Tailwind CSS", "Bootstrap", "Social Media", "Live Chat", "Portfolio", "Blog", 
  "Code Editor", "Syntax Highlighting", "Frontend", "Backend", "Full Stack", "DevOps", "Cloud", 
  "Agile", "Scrum", "Software Development"
];

const EditTaskForm = () => {
    const { user, setLoading } = useContext(UserContext);
    const { updatedTask, setUpdatedTask, setDisplayEditTaskForm} = useContext(TaskPageContext);
    const [teamMembers, setTeamMembers] = useState(null);
    const [teamId, setTeamId] = useState(updatedTask.team);
    const [displayTeamMembers, setDisplayTeamMembers] = useState(false);
    const [displayTags, setDisplayTags] = useState(false);
    const [SelectedMembers, setSelectedMembers] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetch(`https://workasana-backend-sigma.vercel.app/team/details/${teamId}`, {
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
                    throw new Error("Internal server error");
                }
            }
            return data
        })
        .then((responseData) => {
            setTeamMembers(responseData.members);
        })
        .catch((error) => {
            console.log(error.message);
        })
    }, [teamId]);

    const formSubmitHandler = async (event) => {
        event.preventDefault();
        setLoading(true);
        try {
            let filteredMembersByProject = teamMembers.filter(member => !member.projects.includes(updatedTask.project));
            let addProjectsToUsersResponses = await Promise.all(
                filteredMembersByProject.map( member =>
                    fetch(`https://workasana-backend-sigma.vercel.app/user/update/${member._id}`, {
                        method: "POST",
                        body: JSON.stringify({ $push: { projects: updatedTask.project } }),
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                        }
                    })
                )
            );
            let addProjectsToUsersResponsesData = await Promise.all(addProjectsToUsersResponses.map(res => res.json()));

            let filteredMembersByTask = teamMembers.filter(member => !member.tasks.includes(updatedTask._id));
            let addTaskToUsersResponse = await Promise.all(
                filteredMembersByTask.map(member => 
                    fetch(`https://workasana-backend-sigma.vercel.app/user/update/${member._id}`, {
                        method: "POST",
                        body: JSON.stringify({ $push: { tasks: updatedTask._id } }),
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                        }
                    })
                )
            );
            let addTaskToUsersResponseData = await Promise.all(addTaskToUsersResponse.map(res => res.json()));

            let updatedTaskResponse = await fetch(`https://workasana-backend-sigma.vercel.app/task/update/${updatedTask._id}`, {
                method: "POST",
                body: JSON.stringify(updatedTask),
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                }
            });
            let updatedTaskResponseData = await updatedTaskResponse.json();
            if (! updatedTaskResponse.ok) {
                if (updatedTaskResponse.status === 403) {
                    navigate("/");
                } else if (updatedTaskResponse.status === 404) {
                    console.log(updatedTaskResponseData.message);
                } else if (updatedTaskResponse.status === 500) {
                    console.log(updatedTaskResponseData.error);
                }
            }
            setDisplayEditTaskForm(false);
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
                        <p className="fs-3 fw-medium text-center">Edit Task</p>
                        <form onSubmit={formSubmitHandler}>
                            <div className="col mt-4">
                                <label className="fs-5 fw-medium">Name:</label>
                                <input
                                type="text"
                                className="form-control border-black"
                                placeholder="Enter the  name of the task"
                                value={updatedTask.name}
                                onChange={(event) => setUpdatedTask((prevData) => ({
                                    ...prevData, name: event.target.value
                                }))}
                                />
                            </div>
                            <div className="col-md-6 mt-4">
                                <label className="form-label fs-5 fw-medium">Project:</label>
                                <select 
                                className="form-select"
                                value={updatedTask.project}
                                onChange={(event) => {
                                    setProject(event.target.value);
                                    setUpdatedTask((prevData) => ({
                                        ...prevData, project:event.target.value
                                    }));
                                }}
                                >
                                    {user?.projects?.map((project) => {
                                        return (
                                            <option value={project._id} key={project._id}>{project.name}</option>
                                        )
                                    })}
                                </select>
                            </div>
                            <div className="col-md-6 mt-4">
                                <label className="form-label fs-5 fw-medium">Team:</label>
                                <select
                                className="form-select"
                                value={updatedTask.team}
                                onChange={(event) => {
                                    setTeamId(event.target.value);
                                    setUpdatedTask((prevData) => ({
                                        ...prevData, team: event.target.value
                                    }))
                                }}
                                >
                                    {user?.teams?.map((team) => {
                                        return (
                                            <option value={team._id} key={team._id}>{team.name}</option>
                                        )
                                    })}
                                </select>
                            </div>
                            <div className="col mt-4">
                                <div className="form-check">
                                    <input
                                    type="checkbox"
                                    className="form-check-input border-black"
                                    onChange={(event) => {
                                        if (event.target.checked) {
                                            setDisplayTeamMembers(true)
                                        } else {
                                            setDisplayTeamMembers(false);
                                        }
                                    }}
                                    />
                                    <label className="form-check-label fs-5 fw-medium">Select Owners:</label>
                                </div>
                            </div>
                            {displayTeamMembers && <div className="col -mt-4">
                                   {teamMembers?.map((owner) => {
                                    if (updatedTask.owners.includes(owner._id)) {
                                        return (
                                            <div>
                                                <div className="form-check">
                                                <input
                                                type="checkbox"
                                                className="form-check-input border-black"
                                                checked
                                                name="owner"
                                                value={owner._id}
                                                onChange={(event) => {
                                                    setUpdatedTask((prevData) => ({
                                                        ...prevData, owners: prevData.owners.filter(ele => ele !== event.target.value)
                                                    }));
                                                    setSelectedMembers((prevArray) => prevArray.filter(ele => ele !== event.target.value))
                                                }}
                                                />
                                                <label className="form-check-label">{owner.name}</label>
                                            </div>
                                            </div>
                                        )
                                    } else {
                                        return (
                                            <div className="form-check">
                                                <input
                                                type="checkbox"
                                                className="form-check-input border-black"
                                                name="owner"
                                                value={owner._id}
                                                onChange={(event) => {
                                                    setUpdatedTask((prevData) => ({
                                                        ...prevData, owners: [...prevData.owners, event.target.value]
                                                    }));
                                                    setSelectedMembers((prevArray) => [...prevArray, event.target.value]);
                                                }}
                                                />
                                                <label className="form-check-label">{owner.name}</label>
                                                <br/>
                                            </div>
                                        )
                                    }
                                   })}
                                </div>}
                                <div className="col mt-4">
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
                                {displayTags && <div className="row">
                                       {tags.map((tag) => {
                                        if (updatedTask.tags.includes(tag)) {
                                            return (
                                                <div className="col-md-3">
                                                    <div className="form-check">
                                                        <input
                                                        type="checkbox"
                                                        className="form-check-input"
                                                        checked
                                                        value={tag}
                                                        onChange={(event) => setUpdatedTask((prevData) => ({
                                                            ...prevData, tags: prevData.tags.filter(ele => ele !== event.target.value)
                                                        }))}
                                                        />
                                                        <label className="form-check-label">{tag}</label>
                                                    </div>
                                                </div>
                                            )
                                        } else {
                                            return (
                                                <div className="col-md-3">
                                                    <div className="form-check">
                                                        <input
                                                        type="checkbox"
                                                        className="form-check-input"
                                                        value={tag}
                                                        onChange={(event) => setUpdatedTask((prevData) => ({
                                                            ...prevData, tags: [...prevData.tags, event.target.value]
                                                        }))}
                                                        />
                                                        <label className="form-check-label">{tag}</label>
                                                    </div>
                                                </div>
                                            )
                                        }
                                       })}
                                    </div>}
                                    <div className="col-md-4 mt-4">
                                        <label className="form-label fs-5 fw-medium">Time to Complete:</label>
                                        <input
                                        type="text"
                                        className="form-control border-black"
                                        value={updatedTask.timeToComplete}
                                        onChange={(event) => setUpdatedTask((prevData) => ({
                                            ...prevData, timeToComplete: event.target.value
                                        }))}
                                        />
                                    </div>
                                    <div className="col-md-4 mt-4">
                                        <label className="fs-5 fw-medium">Status:</label>
                                        <select 
                                        className="form-select"
                                        value={updatedTask.status}
                                        onChange={(event) => setUpdatedTask((prevData) => ({
                                            ...prevData, status: event.target.value
                                        }))}
                                        >
                                            <option value="To Do">To Do</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Completed">Completed</option>
                                            <option value="Blocked">Blocked</option>
                                        </select>
                                    </div>
                                    <div className="col-md-4 mt-4">
                                        <label className="form-label fs-5 fw-medium">Priority:</label>
                                        <select
                                        className="form-select"
                                        value={updatedTask.priority}
                                        onChange={(event) => setUpdatedTask((prevData) => ({
                                            ...prevData, priority: event.target.value
                                        }))}
                                        >
                                            <option value="High">High</option>
                                            <option value="Medium">Medium</option>
                                            <option value="Low">Low</option>
                                        </select>
                                    </div>
                                    <div className="d-flex py-4">
                                        <button className="btn btn-secondary" onChange={() => setDisplayEditTaskForm(false)}>Cancel</button>
                                        <button className="btn btn-primary ms-5" type="submit">Save</button>
                                    </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default EditTaskForm