resource "aws_key_pair" "movie_key" {
  key_name   = var.key_name
  public_key = file("${path.module}/movie-key.pub")
}

resource "aws_instance" "movie_server" {

  ami           = "ami-060e277c0d4cce553"
  instance_type = var.instance_type

  key_name = aws_key_pair.movie_key.key_name

  vpc_security_group_ids = [
    aws_security_group.movie_sg.id
  ]

  root_block_device {
    volume_size = 20
  }

  user_data = <<-EOF
#!/bin/bash

apt update -y

apt install docker.io -y

curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64" \
-o /usr/local/bin/docker-compose

chmod +x /usr/local/bin/docker-compose

systemctl enable docker

systemctl start docker
EOF

  tags = {
    Name = "Movie-App"
  }
}