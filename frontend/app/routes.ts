import { index, route, type RouteConfig } from '@react-router/dev/routes'

export default [
    index('modules/tickets/pages/board.tsx'),
    route('tickets/:id', 'modules/tickets/pages/ticket-detail.tsx'),
    route('login', 'modules/users/pages/login.tsx'),
] satisfies RouteConfig