import styles from "./ProfileCard.module.css";

const ProfileCard = ({
  icon,
  title,
  description,
  className = "",
  onClick,
}) => {
  return (
    <div
      className={`${styles.card} ${className}`}
      onClick={onClick}
    >
      <div className={styles.iconWrapper}>{icon}</div>

      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </div>
  );
};

export default ProfileCard;