let view = {
    displayMessage(msg) {
        let messageArea = document.getElementById("messageArea")
        messageArea.innerHTML = msg
    },
    displayHit(location) {
        let cell = document.getElementById(location)
        cell.setAttribute("class", "hit")
    },
    displayMiss(location) {
        let cell = document.getElementById(location)
        cell.setAttribute("class", "miss")
    }
}

let model = {
    boardSize: 7,
    numShips: 3,
    shipLength: 3,
    shipsSunk: 0,
    shots: [],
    ships: [  { locations: [0, 0, 0], hits: ['', '', ''] },
              { locations: [0, 0, 0], hits: ['', '', ''] },
              { locations: [0, 0, 0], hits: ['', '', ''] }],
    fire(guess) {
    // Проверяем, не стреляли ли уже в эту клетку
    if (this.shots.includes(guess)) {
        view.displayMessage("Вы уже стреляли в эту клетку!")
        return false
    }
    
    // Добавляем выстрел в историю
    this.shots.push(guess)
    
    for (let i = 0; i < this.numShips; i++) {
        let ship = this.ships[i]
        let index = ship.locations.indexOf(guess)
        if (index >= 0) {
           // Проверяем, не было ли уже попадание
           if (ship.hits[index] === 'hit') {
               view.displayMessage("Вы уже поражали эту часть корабля!")
               return false
           }
           
           ship.hits[index] = 'hit'
           view.displayHit(guess)
           view.displayMessage("ПОПАЛИ!")
           if (this.isSunk(ship)) {
               view.displayMessage("Вы потопили мой корабль!")
               this.shipsSunk++
           }
           return true
        }
    }
    
    view.displayMiss(guess)
    view.displayMessage("ПРОМАХ!")
    return false
    },
    isSunk(ship) {return (!ship.hits.includes(''))},
    generateShipLocation() {
        let locations
        for (let i = 0; i < this.numShips; i ++) {
            do {
                locations = this.generateShip()
            } while (this.collision(locations))
            this.ships[i].locations = locations
        }
    },
    generateShip() {
        let diraction = Math.floor(Math.random() * 2)
        let row;
        let col;
        if (diraction === 1) {
            row = Math.floor(Math.random() * this.boardSize)
            col = Math.floor(Math.random() * (this.boardSize - this.shipLength))
        } else {
            row = Math.floor(Math.random() * (this.boardSize - this.shipLength))
            col = Math.floor(Math.random() * this.boardSize)
        }
        let newShipLocations = []
        for (let i = 0; i < this.shipLength; i ++) {
            if (diraction === 1) {
                newShipLocations.push(`${row}${(col + i)}`)
            } else {
                newShipLocations.push(`${(row + i)}${col}`)
            }
        }
        return newShipLocations
    },
    collision(locations) {
        for (let i = 0; i < this.numShips; i ++) {
            let ship = this.ships[i]
            for (let j = 0; j < locations.length; j ++) {
                if (ship.locations.includes(locations[j])) {
                    return true
                }
            }
        }
        return false
    }
}

let controller = {
    guesses: 0,
    parseGuess(guess) {
    const alphabet = ["A", "B", "C", "D", "E", "F", "G"]
    
    if (guess === null || guess.length !== 2) {
        alert("Упс, пожалуйста введите букву и число правильно")
    } else {
        let firstChar = guess.charAt(0)
        let row = alphabet.indexOf(firstChar)
        let column = guess.charAt(1)

        if (isNaN(column)) {
            alert("Упс, этого нет на доске")
        } else if (row < 0 || row >= model.boardSize || column <0 || column >= model.boardSize) {
            alert("Упс, напишите заглавную, английскую букву")
        } else {
            return row + column
        }
    }
    return null
},

    processGuess(guess) {
        let location = this.parseGuess(guess)
        if (location) {
             this.guesses ++
             let hit = model.fire(location)
             if (hit && model.shipsSunk === model.numShips) {
                view.displayMessage(`Вы потопили все мои корабли за ${this.guesses} попыток!`)
             }
        }
    }
    
}

function init() {
    let fireButton = document.getElementById("fireButton")
    fireButton.onclick = handleFireButton
    let guessInput = document.getElementById("guessInput")
    guessInput.onkeydown = handleKeyDown

    model.generateShipLocation()
}

function handleKeyDown(e) {
    let fireButton = document.getElementById("fireButton")
    if (e.keyCode === 13) {
        fireButton.click()
        return false
    }
} 

function handleFireButton() {
    let guessInput = document.getElementById("guessInput")
    let guess = guessInput.value
    controller.processGuess(guess)
    guessInput.value = ""
}

window.onload = init
 

