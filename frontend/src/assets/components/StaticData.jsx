// This is only a static data because there is still no backend. (Pabura na lang Mark)
// This is the most crucial part of this system. Dito papasok yung data para mag display,
// sa Home, Payment and Sales. (from ESP32 to Pi to Flask to React) 
// Di ko lang alam kapag may actual backend na, paano format niyan.
// As of now, static data lang para alam ko kung tama ba yung routings and flow ng data.
// Since isang component lang ginagamit sa Home, Sales and Payment page. Nag re-rely sila mostly sa
// ID

export const staticData = [
  {id: 1, name: 'Table 1', session: '1:00:00', status: "Done"},
  {id: 2, name: 'Table 2', session: '0:00:00', status: "Vacant"},
  {id: 3, name: 'Table 3', session: '0:35:20', status: "In Session"},
  {id: 4, name: 'Table 4', session: '0:00:00', status: "Not Available"},
  {id: 5, name: 'Table 5', session: '0:00:00', status: "Not Available"},
  {id: 6, name: 'Table 6', session: '0:00:00', status: "Not Available"}
 ];