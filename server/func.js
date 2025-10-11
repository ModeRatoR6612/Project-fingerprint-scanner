const ADD_USER = 'INSERT INTO users (FIO) VALUES (?);'
const FIND_USER_BY_FPRINT = `SELECT USER_ID FROM fingerprints WHERE ID = ?;`;
const ADD_LOG = `INSERT INTO logs (USER_ID, Time, Type) VALUES (?, NOW(), ?);`
const DEL_USER = `DELETE FROM users WHERE USER_ID = ?;`
const ADD_FINGERPRINT = `INSERT INTO fingerprints (ID, USER_ID) VALUES (?, ?)`
const FIND_FINGERPRINT = `SELECT COUNT(*) as cnt FROM fingerprints WHERE id = ?`
const DEL_FINGERPRINT = `DELETE FROM fingerprints WHERE ID = ?`
const DEL_ALL_FINGERPRINTS = `DELETE FROM fingerprints`
const SHOW_LOGS = `
SELECT 
  logs.ID, 
  logs.USER_ID, 
  users.FIO, 
  DATE_FORMAT(logs.Time, '%d.%m.%Y—%H:%i:%s') AS time, 
  logs.Type
FROM logs
JOIN users ON logs.USER_ID = users.USER_ID;
`

export {ADD_USER, ADD_LOG, DEL_USER, ADD_FINGERPRINT, DEL_FINGERPRINT, FIND_FINGERPRINT, DEL_ALL_FINGERPRINTS, FIND_USER_BY_FPRINT, SHOW_LOGS};