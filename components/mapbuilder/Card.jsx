import { styles } from "./styles";
export default function Card({titulo,valor,cor="#0F4C81"}){return <div style={styles.card}><span>{titulo}</span><strong style={{color:cor}}>{valor}</strong></div>;}