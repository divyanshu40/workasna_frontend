import { DisplayComponentsContext } from "../pages/Projects";
import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../context/UserProvider";

const EditProject = () => {
    const { setUpdatedProject, setLoading, updatedProject, setDisplayEditProjectForm } = useContext(DisplayComponentsContext);
    const navigate = useNavigate()

    const formSubmitHandler = (event) => {
        event.preventDefault();
        let projectId = updatedProject._id;
        setLoading(true);
        fetch(`https://workasana-backend-sigma.vercel.app/project/update/${projectId}`, {
            method: "POST",
            body: JSON.stringify(updatedProject),
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
            }
        })
        .then( async (response) => {
            let data = await response.json();
            if (response.status === 403) {
                navigate("/");
            } else if (response.status === 404 ) {
                throw new Error(data.message);
            } else if (response.status === 500) {
                throw new Error(data.error);
            }
            return data
        })
        .then((responseData) => {
            console.log(responseData);
            setDisplayEditProjectForm(false);
            
        })
        .catch((error) => {
            console.log("Error: ", error.message)
        })
        .finally(() => {
            setLoading(false);
        })
    }

    return (
        <div className="row d-flex justify-content-center">
            <div className="col-md-6">
                <div className="card">
                    <div className="card-body">
                        <p className="fs-3 fw-medium text-center">Edit Project</p>
                        <form onSubmit={formSubmitHandler}>
                            <div className="col mt-4">
                                <label className="form-label fs-5 fw-medium">Name: </label>
                                <input
                                type="text"
                                className="form-control border-black"
                                value={updatedProject?.name}
                                onChange={(event) => setUpdatedProject((prevData) => ({
                                    ...prevData, name: event.target.value
                                }))}
                                />
                            </div>
                            <div className="col mt-4">
                                <label className="form-label fs-5 fw-medium">Description:</label>
                                <textarea 
                                className="form-control" 
                                rows={5} 
                                cols={50}
                                value={updatedProject?.description}
                                onChange={(event) => setUpdatedProject((prevData) => ({
                                    ...prevData, description: event.target.value
                                }))}
                                ></textarea>
                            </div>
                            <div className="col-md-4 mt-4">
                                <label className="form-label fs-5 fw-medium">Status:</label>
                                <select
                                className="form-select"
                                value={updatedProject?.status}
                                onChange={(event) => setUpdatedProject((prevData) => ({
                                    ...prevData, status: event.target.value
                                }))}
                                >
                                    <option value="">--Select Status--</option>
                                    <option value="To Do">To Do</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Blocked">Blocked</option>
                                </select>
                            </div>
                            <div className="col py-4">
                                <button className="btn btn-secondary" onClick={(event) => {
                                    event.preventDefault();
                                    setDisplayEditProjectForm(false);
                                }}>Cancel</button>
                                <button type="submit" className="btn btn-primary ms-5">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

const EditProjectPage = () => {
    return <EditProject/>
}

export default EditProjectPage