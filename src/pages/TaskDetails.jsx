import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Navbar from "../components/Navbar";

const status = ["To Do", "In Progress", "Completed", "Blocked"];

const TaskDetails = ({taskDetails, setTaskDetails, loading, setLoading}) => {

    const taskCreationDate = new Date(taskDetails?.createdAt);
    let dueDate = new Date(taskCreationDate);
    dueDate.setDate(dueDate.getDate() + taskDetails?.timeToComplete);
    let day = String(dueDate.getDate()).padStart(2, "0");
    let month = String(dueDate.getMonth() + 1).padStart(2, "0");
    let year = String(dueDate.getFullYear());
    let formattedDate = `${day} - ${month} - ${year}`;

    const navigate = useNavigate();

    const statusChangeHandler = (event) => {
        setLoading(true);
        fetch(`https://workasana-backend-sigma.vercel.app/task/update/${taskDetails._id}`, {
            method: "POST",
            body: JSON.stringify({ status: event.target.value }),
            headers: {
                "Content-Type": "application/json",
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
            setTaskDetails(responseData);
        })
        .catch((error) => {
            console.log(error.message);
        })
        .finally(() => {
            setLoading(false);
        })
    }

    return (
        <div className="row d-flex justify-content-center py-5">
  <div className="col-md-6">
    <p className="fs-2 fw-medium text-light text-center">Task: {taskDetails.name}</p>
    <div className="card">
      <div className="card-body">
        <p className="fs-3 fw-medium text-center">Task Details</p>
        <div className="d-flex justify-content-between">
          {status.map((ele, index) => {
            if (taskDetails.status === ele) {
              return (
                <div className="form-check" key={index}>
                  <input
                    type="radio"
                    className="form-check-input border-black"
                    name="status"
                    value={ele}
                    checked={true}
                    readOnly
                  />
                  <label className="form-check-label fw-medium">{ele}</label>
                </div>
              );
            } else {
              return (
                <div className="form-check" key={index}>
                  <input
                    type="radio"
                    className="form-check-input border-black"
                    name="status"
                    value={ele}
                    onChange={statusChangeHandler}
                  />
                  <label className="form-check-label fw-medium">{ele}</label>
                </div>
              );
            }
          })}
        </div>
        <div className="row py-4">
          <div className="col">
            <div>
              <span className="fs-4 fw-medium">Project:</span>
              <br />
              <span className="fs-5 fw-medium" style={{ color: "grey" }}>
                {taskDetails?.project?.name}
              </span>
            </div>
            <br />
            <div>
              <span className="fs-4 fw-medium">Team:</span>
              <br />
              <span className="fs-5 fw-medium" style={{ color: "grey" }}>
                {taskDetails?.team?.name}
              </span>
            </div>
            <br />
            <div>
              <span className="fs-5 fw-medium">Owners: </span>
              <br />
              <span className="fs-5 fw-medium" style={{ color: "grey" }}>
                {taskDetails?.owners?.map((owner) => owner.name).join(", ")}
              </span>
            </div>
          </div>
          <div className="col text-center">
            <div>
                <span className="fs-4 fw-medium">Status:</span>
                <br/>
                {taskDetails?.status === "To Do" && <span className="badge rounded-pill bg-primary">{taskDetails?.status}</span>}
                {taskDetails?.status === "In Progress" && <span className="badge rounded-pill bg-warning">{taskDetails?.status}</span>}
                {taskDetails?.status === "Completed" && <span className="badge rounded-pill bg-success">{taskDetails?.status}</span>}
                {taskDetails?.status === "Blocked" && <span className="badge rounded-pill bg-danger">{taskDetails?.status}</span>}
            </div>
            <br/>
            <div>
                <span className="fs-4 fw-medium">Tags:</span>
                <br/>
                <span className="fs-5 fw-medium" style={{ color: "grey"}}>{taskDetails?.tags.join(", ")}</span>
            </div>
            <br/>
            <div>
                <span className="fs-4 fw-medium">Due Date:</span>
                <br/>
                <span className="fs-5 fw-medium" style={{ color: "grey"}}>{formattedDate}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

    )
}

const TaskDetailsPageComponents = () => {
    const { id } = useParams();
    const [loading, setLoading] = useState(true);
    const [taskDetails, setTaskDetails] = useState(null);
    const navigate = useNavigate();
    
    useEffect(() => {
        setLoading(true);
        fetch(`https://workasana-backend-sigma.vercel.app/task/details/${id}`, {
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
                    throw new Error(data.error);
                }
            }
            return data;
        })
        .then((responseData) => {
            setTaskDetails(responseData);
        })
        .catch((error) => {
            console.log(error.message)
        })
        .finally(() => {
            setLoading(false);
        })
    }, []);

    return (
        <div>
           <Header/>
           <div className="row">
               <div className="col-md-2">
                <Navbar/>
               </div>
               <div className="col bg-dark">
                <div className="container">
                    {loading && <div className="spinner-border text-primary position-fixed top-50 start-50"></div>}
                    {!loading && <TaskDetails taskDetails={taskDetails} setTaskDetails={setTaskDetails} loading={loading} setLoading={setLoading}/>}
                </div>
               </div>
            </div> 
        </div>
    )
}

const TaskDetailsPage = () => {
    return <TaskDetailsPageComponents/>
}

export default TaskDetailsPage