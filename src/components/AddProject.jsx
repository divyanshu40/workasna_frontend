import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../context/UserProvider";
import { DashboardContext } from "../pages/Dashboard";
import UserProvider from "../context/UserProvider";

const AddProject = () => {
    const { user, setUser, setError, setLoading} = useContext(UserContext);
    const { setDisplayAddProjectForm } = useContext(DashboardContext);
    const [projectData, setProjectData] = useState({tasks: []});
    const navigate = useNavigate();

    const formInputHandler = (event) => {
        setProjectData((prevData) => ({...prevData, [event.target.name]: event.target.value }));
    }

    const formSubmitHandler = async (event) => {
        event.preventDefault()
        setLoading(true);
        try {
            let projectAddingResponse = await fetch("https://workasana-backend-sigma.vercel.app/projects/new", {
                method: "POST",
                body: JSON.stringify(projectData),
                headers: {
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`,
                    "Content-Type": "application/json"
                }
            })
            let projectAddingResponseData = await projectAddingResponse.json();
            if (!projectAddingResponse.ok) {
                if (projectAddingResponse.status === 403) {
                    navigate("/");
                    return;
                } else {
                    setError(projectAddingResponseData);
                    return;
                }
            }
            let projectIds = user?.projects.map(project => project._id);
            let updateUserResponse = await fetch("https://workasana-backend-sigma.vercel.app/user/update", {
                method: "POST",
                body: JSON.stringify({ projects: [...projectIds, projectAddingResponseData._id]}),
                headers: {
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`,
                    "Content-Type": "application/json"
                }
            });
            let updateUserResponseData = await updateUserResponse.json();
            if (! updateUserResponse.ok) {
                if (updateUserResponse.status === 403) {
                    setLoading(false);
                    navigate("/");
                    return;
                } else {
                    setError(updateUserResponseData);
                    setLoading(false);
                    setUser(null);
                    return;
                }
            }
            setUser(updateUserResponseData);
            setDisplayAddProjectForm(false);
            setLoading(false);
            setError(null);
            
        }catch(error) {
            console.log('Error: ', error);
        }
    }

    return (
        <div className="row d-flex justify-content-center">
            <div className="col-md-6">
                <div className="card">
                    <div className="card-body">
                        <p className="fs-2 fw-medium">Add New Project</p>
                        <form onSubmit={formSubmitHandler}>
                            <div className="mt-4">
                                <label className="fs-5 fw-medium form-label">Name:</label>
                                <input
                                type="text"
                                className="form-control"
                                name="name"
                                placeholder="Enter project name"
                                onChange={formInputHandler}
                                />
                            </div>
                            <div className="mt-4">
                                <label className="form-label fs-5 fw-medium">Description:</label>
                                <textarea 
                                className="form-control"
                                rows={5}
                                cols={50}
                                name="description"
                                placeholder="Enter description of the project"
                                onChange={formInputHandler}
                                ></textarea>
                            </div>
                            <div className="col-md-4 mt-4">
                                <label className="form-label fs-5 fw-medium">Status:</label>
                                <select className="form-select" name="status" onChange={formInputHandler}>
                                    <option value="">--Select Status--</option>
                                    <option value="To Do">To Do</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Blocked">Blocked</option>
                                </select>
                            </div>
                            <div className="py-4 d-flex">
                                <button className="btn btn-secondary" onClick={(event) => {
                                    event.preventDefault();
                                    setDisplayAddProjectForm(false);
                                }}>Cancel</button>
                                <button className="btn btn-primary ms-4" type="submit">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

const AddProjectForm = () => {
    return (
        <UserProvider>
            <AddProject/>
        </UserProvider>
    )
}

export default AddProjectForm;