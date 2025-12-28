import axios from "axios";

export const backend_springboot_URL = axios.create({
  baseURL: "http://localhost:8058",
  headers: {
    "Content-Type": "application/json",
  },
});



export const  pdf_creator_URL_complete = 'not performed yet';






