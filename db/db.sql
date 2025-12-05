use adipan_app;

CREATE TABLE registro(
	id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(90) NOT NULL,
    dni varchar(20) not null,
    phone VARCHAR(90) NOT NULL UNIQUE,
    direccion VARCHAR(90) NOT NULL,
    region VARCHAR(90) NOT NULL,
    provincia VARCHAR(90) NOT NULL,
    distrito VARCHAR(180) NOT NULL,
    email VARCHAR(90) NOT NULL UNIQUE,
    password VARCHAR(90) NOT NULL ,
    created_at TIMESTAMP(0) NOT NULL,
    updated_at TIMESTAMP(0) NOT NULL
);