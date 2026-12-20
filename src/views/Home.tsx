import { useAuth } from '@/auth'

const Home = () => {
    const { user } = useAuth()
    return (
        <p className="text-base">
            <bdi>{user.userName}</bdi>، خوش آمدید!
        </p>
    )
}

export default Home
