# PRD - Micheladas El ALUCIN App

## Descripción
App móvil para el negocio "Micheladas El ALUCIN" que permite gestionar clientes, sistema de puntos y promociones. La app es utilizada tanto por el dueño (admin) para registrar ventas y agregar puntos, como por los clientes para ver sus puntos acumulados y promociones.

## Funcionalidades Principales

### 1. Autenticación
- Registro de clientes (nombre, teléfono, email, contraseña)
- Inicio de sesión con email/contraseña
- Roles: admin y client
- JWT tokens para sesión persistente

### 2. Sistema de Puntos
- Compra = +3 puntos
- Historia en redes sociales = +7 puntos
- 50 puntos = 1 bebida GRATIS
- VIP automático después de 10 compras

### 3. Menú Completo
- **Micheladas**: Clásica, Cubana, Clamato (Caguama Completa)
- **Especiales**: Azulitos, Rojitos (2x$160, 3x$230, 4x$300, 5x$360)
- **Refrescantes**: Mojitos (2x$170, 3x$245, 4x$330, 5x$410), Whisky, Paloma, Piña Colada
- **Preparados 1L**: Sangría, Mineral, Squirt

### 4. Horarios de Servicio
- Viernes: 4:00 PM - 1:00 AM
- Sábado: 2:00 PM - 3:00 AM
- Domingo: 11:00 AM - 4:00 PM

### 5. Programa de Referidos
- 1 Bebida: 10% descuento
- 2 Bebidas: 25% descuento
- 3+ Bebidas: 30% descuento

### 6. Panel de Administrador
- Buscar clientes por nombre/email/teléfono
- Ver lista de todos los clientes
- Agregar puntos por compra (+3) o historia (+7)
- Canjear bebida gratis (-50 puntos)

### 7. Redes Sociales y Contacto
- Facebook: micheladas el ALUCIN
- Instagram: @micheladas_el_alucin
- WhatsApp pedidos: 55 2149 6475
- Solo servicio a domicilio

## Stack Técnico
- **Frontend**: Expo React Native (SDK 54) con expo-router
- **Backend**: FastAPI (Python)
- **Base de Datos**: MongoDB
- **Auth**: JWT con bcrypt

## Pantallas
1. Bienvenida (index) - Logo, info puntos, botones login/registro
2. Login - Email y contraseña
3. Registro - Nombre, teléfono, email, contraseña
4. Home - Puntos, progreso, acciones rápidas, promociones, horarios
5. Menú - Precios, bebidas, horarios, referidos, redes sociales, contacto
6. Historial - Lista de movimientos de puntos
7. Admin - Buscar clientes, agregar puntos, canjear premios
