import PropTypes from 'prop-types'

const Notification = ({ notification }) => {
  if (!notification || !notification.message) {
    return null
  }
  return (
    <div className={`notification ${notification.type || 'success'}`}>
      {notification.message}
    </div>
  )
}

Notification.propTypes = {
  notification: PropTypes.shape({
    message: PropTypes.string,
    type: PropTypes.string
  })
}

export default Notification
