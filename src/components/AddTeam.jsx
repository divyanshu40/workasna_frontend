import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import UserProvider, { UserContext } from "../context/UserProvider";
import { TeamPageContext } from "../pages/Teams";

const AddTeam = () => {
    const { user, setUser, setLoading } = useContext(UserContext);
    const { setDisplayAddTeamForm } = useContext(TeamPageContext)
    const [teamData, setTeamData] = useState({
        name: "",
        description: "",
        members: []
    });
    const [error, setError] = useState(null);
    const [inputEmail, setInputEmail] = useState("");
    const [uniqueIds, setUniqueIds] = useState([]);
    const [isSaved, setIsSaved] = useState(true);
    const [emailIds, setEmailIds] = useState([]);
    const [membersCount, setMembersCount] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        if (user && teamData.members.length === 0) {
            setTeamData((prevData) => ({
                ...prevData, members: [...prevData.members, user.email]
            }))
        }
    }, [user])

    const addOrRemoveMembers = (id) => {
        if (uniqueIds.includes(id)) {
            setTeamData((prevData) => ({
                ...prevData, members: prevData.members.filter((ele) => {
                    let emailArray = emailIds.map(ele => ele.email);
                    return ! emailArray.includes(ele)
                })
            }));
            setUniqueIds((prevArray) => prevArray.filter(ele => ele !== id));
            setEmailIds((prevArray) => prevArray.filter(obj => obj.id !== id));
        } else {
            setTeamData((prevData) => ({
                ...prevData, members: [...prevData.members, inputEmail]
            }))
            setUniqueIds((prevArray) => [...prevArray, id]);
            setEmailIds((prevArray) => [...prevArray, { id: id, email: inputEmail}]);
            setIsSaved(true);
        }
    }

    const createTeamHandler = async () => {
        setLoading(true);
        try {
            let addedTeamResponse = await fetch("https://workasana-backend-sigma.vercel.app/team/new", {
                method: "POST",
                body: JSON.stringify(teamData),
                headers: {
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`,
                    "Content-Type": "application/json"
                }
            });
            let addedTeamResponseData = await addedTeamResponse.json();
            if (! addedTeamResponse.ok) {
                if (addedTeamResponse.status === 403) {
                    setLoading(false);
                    navigate("/");
                    return; 
                } else {
                    setError("Network Error");
                    return;
                }
            }
            let updatedUsersResponses = await Promise.all(
                teamData.members.map((emailId) => 
                    fetch(`https://workasana-backend-sigma.vercel.app/user/update/details`, {
                        method: "POST",
                        body: JSON.stringify({
                            userData: {
                                email: emailId
                            },
                            updatedData: {
                                $push: { teams: addedTeamResponseData._id}
                            }
                        }),
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                        }
                    })
                )
            );
            let updatedUsersResponsesData = await Promise.all(updatedUsersResponses.map(res => res.json()));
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
            setLoading(false);
            setDisplayAddTeamForm(false);
        } catch(error) {
            console.log('Error: ', error);
        }
    }
    

    return (
        <div className="d-flex justify-content-center bg-dark">
        <div className="col-md-6 py-5">
        <div className="card">
            <div className="card-body">
                {error && <p className="fs-5 fw-medium">{error.message}</p>}
                { !error &&<div>
                <p className="fs-3 fw-medium text-center py-4">Create New Team</p>
                <div className="col-md-4">
                    <label className="form-label fs-5 fw-medium">Name:</label>
                    <input
                    type="text"
                    className="form-control border-black"
                    placeholder="Enter name of the team"
                    onChange={(event) => setTeamData((prevData) => ({...prevData, name: event.target.value}))}
                    />
                </div>
                <div className="mt-4">
                    <label className="form-label fs-5 fw-medium">Description:</label>
                    <textarea
                    className="form-control border-black"
                    rows={5}
                    cols={50}
                    placeholder="Enter the description"
                    onChange={(event) => setTeamData((prevData) => ({...prevData, description: event.target.value }))}
                    ></textarea>
                </div>
                <div className="mt-4">
                    {membersCount.map((ele) => {
                        return (
                            <div key={ele}>
                                <div className="col-md-4 input-group mt-4">
                                <input
                                type="text"
                                className="form-control"
                                placeholder="Enter the email id of member"
                                onChange={(event) => setInputEmail(event.target.value)}
                                />
                                {uniqueIds.includes(ele) ? <button className="btn btn-danger" onClick={() => {
                                    addOrRemoveMembers(ele)
                                }}>Remove</button> : <button className="btn btn-success" onClick={() => {
                                    addOrRemoveMembers(ele)
                                }}>Save</button>}
                                </div>
                                {uniqueIds.includes(ele) && <p className="fs-5 fw-medium" style={{ color: "green"}}>Member added to the team.</p>}
                            </div>
                        )
                    })}
                    {!isSaved && <p className="fs-5 fw-medium">Please save the entered email id to add more members.</p>}
                    <div className="py-4">
                        {isSaved ? <button className="btn btn-primary" onClick={() => {
                            setMembersCount((prevArray) => [...prevArray, Date.now()]);
                            setIsSaved(false);
                        }}>+Add Members</button> : <button className="btn btn-primary" disabled>+Add Members</button>}
                    </div>
                </div>
                <div className="py-4 d-flex">
                    <button className="btn btn-secondary" onClick={() => setDisplayAddTeamForm(false)}>Cancel</button>
                    <button className="btn btn-primary ms-5" onClick={createTeamHandler}>Create Team</button>
                </div>
                </div>}
            </div>
        </div>
        </div>
        </div>
    )
}

const AddTeamFormPage = () => {
    return (
        <UserProvider>
            <AddTeam/>
        </UserProvider>
    )
}

export default AddTeamFormPage