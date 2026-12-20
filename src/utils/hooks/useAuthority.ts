function useAuthority(userAuthority: string[] = [], authority: string[] = []) {
    return (
        authority.length === 0 ||
        authority.some((role) => userAuthority.includes(role))
    )
}

export default useAuthority
