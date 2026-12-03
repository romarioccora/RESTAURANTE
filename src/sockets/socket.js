function configurarSockets(io) {
    io.on('connection', (socket) => {
        console.log(`Cliente conectado: ${socket.id}`);

        // Unirse a una sala del restaurante
        socket.on('unirseSala', (sala) => {
            if (typeof sala !== 'string' || sala.trim() === '') {
                return;
            }

            socket.join(sala);
            console.log(`Socket ${socket.id} unido a sala: ${sala}`);
        });

        // Desconexión del cliente
        socket.on('disconnect', () => {
            console.log(`Cliente desconectado: ${socket.id}`);
        });
    });
}

module.exports = configurarSockets;