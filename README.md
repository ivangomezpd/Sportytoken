# SportyToken (SPT)

![Solidity](https://img.shields.io/badge/Solidity-^0.8.24-363636?logo=solidity)
![License](https://img.shields.io/badge/License-MIT-blue.svg)
![OpenZeppelin](https://img.shields.io/badge/OpenZeppelin-Contracts-4E5EE4?logo=openzeppelin)

**SportyToken** es un token ERC20 diseñado para clubes deportivos que desean recompensar y fidelizar a sus miembros, atletas y aficionados mediante un sistema de tokens canjeables.

## 📋 Tabla de Contenidos

- [Características](#-características)
- [Tecnologías](#-tecnologías)
- [Instalación](#-instalación)
- [Uso](#-uso)
- [Funciones del Contrato](#-funciones-del-contrato)
- [Despliegue](#-despliegue)
- [Casos de Uso](#-casos-de-uso)
- [Seguridad](#-seguridad)
- [Licencia](#-licencia)

## ✨ Características

- **Token ERC20 Estándar**: Totalmente compatible con el estándar ERC20
- **Acuñación Controlada**: Solo el propietario puede crear nuevos tokens
- **Quema de Tokens**: Los usuarios pueden quemar sus tokens para canjearlos por recompensas
- **Gestión de Propiedad**: Sistema de propiedad transferible mediante OpenZeppelin Ownable
- **Simplicidad**: Diseño minimalista sin funcionalidades de pausa para facilitar su uso

## 🛠 Tecnologías

- **Solidity**: ^0.8.24
- **OpenZeppelin Contracts**: Librería estándar para contratos seguros
  - ERC20
  - ERC20Burnable
  - Ownable

## 📦 Instalación

### Opción 1: Remix IDE (Recomendado para principiantes)

1. Abre [Remix IDE](https://remix.ethereum.org/)
2. Crea un nuevo archivo llamado `SportyToken.sol`
3. Copia y pega el código del contrato
4. Compila con Solidity 0.8.24 o superior

### Opción 2: Hardhat

```bash
# Clonar el repositorio
git clone <tu-repositorio>
cd sportytoken

# Instalar dependencias
npm install

# Instalar OpenZeppelin
npm install @openzeppelin/contracts

# Compilar
npx hardhat compile
```

### Opción 3: Foundry

```bash
# Inicializar proyecto
forge init sportytoken
cd sportytoken

# Instalar OpenZeppelin
forge install OpenZeppelin/openzeppelin-contracts

# Compilar
forge build
```

## 🚀 Uso

### Desplegar el Contrato

Al desplegar el contrato, debes proporcionar la dirección del propietario inicial:

```solidity
// Ejemplo de despliegue
address initialOwner = 0x1234567890123456789012345678901234567890;
SportyToken token = new SportyToken(initialOwner);
```

### Interactuar con el Contrato

#### Acuñar Tokens (Solo Propietario)

```javascript
// Acuñar 1000 tokens para una dirección
const amount = ethers.parseEther("1000"); // 1000 tokens con 18 decimales
await token.mint(recipientAddress, amount);
```

#### Transferir Tokens

```javascript
// Transferir 50 tokens a otra dirección
const amount = ethers.parseEther("50");
await token.transfer(recipientAddress, amount);
```

#### Quemar Tokens

```javascript
// Quemar 100 tokens propios
const amount = ethers.parseEther("100");
await token.burn(amount);
```

## 📖 Funciones del Contrato

### Funciones Públicas

| Función | Descripción | Restricción |
|---------|-------------|-------------|
| `mint(address to, uint256 amount)` | Acuña nuevos tokens y los asigna a una dirección | Solo propietario |
| `transfer(address to, uint256 amount)` | Transfiere tokens a otra dirección | Cualquier usuario |
| `burn(uint256 amount)` | Quema (destruye) tokens del saldo del usuario | Cualquier usuario |
| `approve(address spender, uint256 amount)` | Aprueba a otra dirección para gastar tokens | Cualquier usuario |
| `transferFrom(address from, address to, uint256 amount)` | Transfiere tokens en nombre de otro usuario | Requiere aprobación |

### Funciones de Consulta

| Función | Descripción | Retorno |
|---------|-------------|---------|
| `balanceOf(address account)` | Consulta el saldo de una dirección | uint256 |
| `totalSupply()` | Consulta el suministro total de tokens | uint256 |
| `name()` | Obtiene el nombre del token | "sportytoken" |
| `symbol()` | Obtiene el símbolo del token | "spt" |
| `decimals()` | Obtiene los decimales del token | 18 |
| `owner()` | Obtiene la dirección del propietario | address |

## 🌐 Despliegue

### Redes de Prueba (Testnet)

#### Sepolia (Ethereum)

```bash
# Con Hardhat
npx hardhat run scripts/deploy.js --network sepolia

# Con Foundry
forge create SportyToken --rpc-url $SEPOLIA_RPC_URL --private-key $PRIVATE_KEY --constructor-args $OWNER_ADDRESS
```

#### Mumbai (Polygon)

```bash
# Con Hardhat
npx hardhat run scripts/deploy.js --network mumbai
```

### Red Principal (Mainnet)

> ⚠️ **ADVERTENCIA**: Asegúrate de auditar el contrato antes de desplegarlo en mainnet

```bash
# Con Hardhat
npx hardhat run scripts/deploy.js --network mainnet

# Con Foundry
forge create SportyToken --rpc-url $MAINNET_RPC_URL --private-key $PRIVATE_KEY --constructor-args $OWNER_ADDRESS --verify
```

## 💡 Casos de Uso

### Para Clubes Deportivos

1. **Recompensas por Asistencia**: Acuñar tokens para miembros que asisten a entrenamientos
2. **Programas de Fidelidad**: Recompensar a aficionados por comprar entradas o merchandising
3. **Canje de Premios**: Los usuarios queman tokens para obtener descuentos, productos o experiencias
4. **Incentivos de Rendimiento**: Premiar a atletas por logros deportivos

### Ejemplo de Flujo

```
1. Club acuña 100 SPT → Usuario asiste a 10 entrenamientos
2. Usuario acumula tokens → Saldo: 100 SPT
3. Usuario canjea 50 SPT → Quema tokens para obtener una camiseta
4. Saldo restante: 50 SPT
```

## 🔒 Seguridad

### Auditorías

- ✅ Utiliza contratos auditados de OpenZeppelin
- ✅ Patrón Ownable para control de acceso
- ✅ Sin funciones de pausa para evitar bloqueos accidentales

### Mejores Prácticas

- **Gestión de Claves**: Nunca compartas la clave privada del propietario
- **Multisig**: Considera usar una billetera multifirma como propietario
- **Límites de Acuñación**: Implementa límites si es necesario para tu caso de uso
- **Auditoría Externa**: Realiza una auditoría profesional antes del despliegue en mainnet

### Consideraciones

> [!WARNING]
> El propietario tiene poder ilimitado para acuñar tokens. Asegúrate de que la dirección del propietario esté protegida adecuadamente.

> [!IMPORTANT]
> Los tokens quemados son destruidos permanentemente y no se pueden recuperar.

## 📄 Licencia

Este proyecto está licenciado bajo la Licencia MIT. Consulta el archivo [LICENSE](LICENSE) para más detalles.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Haz un fork del proyecto
2. Crea una rama para tu característica (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Soporte

Si tienes preguntas o necesitas ayuda:

- 📧 Email: [tu-email@ejemplo.com]
- 🐛 Issues: [GitHub Issues](tu-repositorio/issues)
- 📖 Documentación: Ver carpeta `/docs`

## 🗺️ Roadmap

- [ ] Implementar límites de acuñación
- [ ] Añadir sistema de recompensas automáticas
- [ ] Integrar con aplicación móvil
- [ ] Crear marketplace de canje
- [ ] Implementar staking de tokens

---

**Desarrollado con ❤️ para la comunidad deportiva**
