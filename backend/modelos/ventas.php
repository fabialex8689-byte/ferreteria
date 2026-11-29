<?php
    class ventas{
        //atributos
        private $conexion;

        public function __construct($conexion){
            $this->conexion = $conexion;
        }

        //metodos de clase

        public function consulta(){
            $sql = "SELECT v.*, i.nombre AS producto, c.nombre AS clientes, u.nombre AS usuario FROM ventas v
                    INNER JOIN inventario i ON v.id_producto = i.id_producto
                    INNER JOIN clientes c ON v.id_cliente = c.id_cliente
                    INNER JOIN usuario u ON v.id_usuario = u.id_usuario
                    ORDER BY v.fecha DESC;";
            $res = mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            while($row = mysqli_fetch_array($res)){
                $vec[] = $row;
            }
            return $vec;
        }
        
        public function insertar($params){
            $cantidad= (int)$params->cantidad;
            $id_producto= (int)$params->id_producto;
            $id_cliente= (int)$params->id_cliente;
            $id_usuario= (int)$params->id_usuario;
            
            //validar stock disponible antes de vender//
            $res_stock = mysqli_query($this->conexion, "SELECT stock FROM inventario WHERE id_producto = $id_producto");
            $fila_prod = mysqli_fetch_assoc($res_stock);
            $stock_actual = (int)($fila_prod[ 'stock'] ?? 0);

            if ($stock_actual < $cantidad) {
                $vec = [];
                $vec['resultado'] = "ERROR";
                $vec['mensaje'] = "Stock insuficiente. Disponible: $stock_actual unidades.";
                return $vec;
            }

            $sql = "INSERT INTO ventas(cantidad, precio, subtotal, iva, total, fecha, id_producto, id_cliente, id_usuario) 
                    VALUES($cantidad, $params->precio, $params->subtotal, $params->iva, $params->total, '$params->fecha', $id_producto, $id_cliente, $id_usuario)";

            mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $sql_descuento = "UPDATE inventario SET stock = stock - $cantidad WHERE id_producto = $id_producto";
            mysqli_query($this->conexion, $sql_descuento) or die(mysqli_error($this->conexion));

            $vec = [];
            $vec['resultado'] = "OK";
            $vec["mensaje"] = "Venta registrada y stock descontado";

            return $vec;
        }

        public function editar($id, $params){        
            $sql = "UPDATE ventas SET cantidad = $params->cantidad, precio = $params->precio, subtotal = $params->subtotal, iva = $params->iva, total = $params->total, fecha = '$params->fecha', id_producto = $params->id_producto, id_cliente = $params->id_cliente, id_usuario = $params->id_usuario WHERE id_venta = $id";

            mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            $vec['resultado'] = "OK";
            $vec["mensaje"] = "Se edito el registro";

            return $vec;
        }

        public function eliminar($id){
            //recuperar cantidad y producto antes de borrar para devolver a stock//
            $res_venta = mysqli_query($this->conexion, "SELECT id_producto, cantidad FROM ventas WHERE id_venta = $id");
            if ($fila = mysqli_fetch_assoc($res_venta)) {
                $id_prod = (int)$fila['id_producto'];
                $cant = (int)$fila['cantidad'];
                mysqli_query($this->conexion, "UPDATE inventario SET stock = stock + $cant WHERE id_producto = $id_prod");

            }

            $sql = "DELETE FROM ventas WHERE id_venta = $id";
            mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            $vec['resultado'] = "OK";
            $vec["mensaje"] = "Venta eliminada y stock restaurado";
            return $vec;

        }
        
    }

?>