import { useState } from "react";
import { backend_springboot_URL } from "./uri/uris"
import { DeleteInterface } from "./DeleteInterface";


export function ListofUsers({roleToLoad ,codeName}){
      const [action, setAction] = useState(null); // "delete" | "modify"
  const [selectedUser, setSelectedUser] = useState(null);

      const token = localStorage.getItem("token");
      const uriToGet = roleToLoad === 'CLIENT' ? 'clients' : 'comptables';
      const [data , setData] = useState([]);
  useEffect(() => {
  const fetchData = async () => {
    try {
      const response = await backend_springboot_URL.get(
        `/admin/${uriToGet}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );
      setData(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  fetchData();
}, []);



      return (
    <>
      {/* TABLE */}
      {data.length > 0 && (
        <table border="1" cellPadding="8">
          <thead>
            <tr>
              <th>#</th>
              {Object.keys(data[0]).map((key) => (
                <th key={key}>{key}</th>
              ))}
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {data.map((user, index) => (
              <tr key={index}>
                <td>{index}</td>

                {Object.values(user).map((value, i) => (
                  <td key={i}>{value}</td>
                ))}

                <td>
                  <button onClick={() => handleDelete(user)}>Delete</button>
                  <button onClick={() => handleModify(user)}>Modify</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* CONDITIONAL INTERFACES */}
      {action === "delete" && (
        <DeleteInterface code={selectedUser} />
      )}

      {action === "modify" && (
        <ModifyUser user={selectedUser} />
      )}
    </>
  );
}