
import express from 'express';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const users = [];

let alunos = [
    { id: 1, nome: 'Ana Silva', ra: '123456', nota1: 8.0, nota2: 7.0 },
    { id: 2, nome: 'Pedro Santos', ra: '234567', nota1: 5.0, nota2: 4.0 },
    { id: 3, nome: 'Maria Oliveira', ra: '345678', nota1: 9.0, nota2: 8.0 }
];

// CADASTRO DE USUÁRIO
app.post('/register', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: 'Informe usuário e senha!' });
    }

    const userExists = users.find(user => user.username === username);

    if (userExists) {
        return res.status(400).json({ message: 'Usuário já cadastrado!' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    users.push({
        username,
        password: hashedPassword
    });

    return res.status(201).json({
        message: 'Usuário cadastrado com sucesso!'
    });
});

// LOGIN
app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: 'Informe usuário e senha!' });
    }

    const user = users.find(user => user.username === username);

    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({
            message: 'Usuário ou senha incorretos!'
        });
    }

    const token = jwt.sign(
        { username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: '1h', algorithm: 'HS256' }
    );

    return res.json({ token });
});

// MIDDLEWARE JWT
function authenticateJWT(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Token não informado!'
        });
    }

    const token = authHeader.split(' ')[1];

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).json({
                message: 'Token inválido ou expirado!'
            });
        }

        req.user = decoded;
        next();
    });
}

// PROTEÇÃO DAS ROTAS DE ALUNOS
app.use('/alunos', authenticateJWT);

// LISTAR TODOS OS ALUNOS
app.get('/alunos', (req, res) => {
    return res.json(alunos);
});

// LISTAR MÉDIAS
app.get('/alunos/medias', (req, res) => {
    const resultado = alunos.map(aluno => ({
        nome: aluno.nome,
        media: (aluno.nota1 + aluno.nota2) / 2
    }));

    return res.json(resultado);
});

// LISTAR APROVADOS E REPROVADOS
app.get('/alunos/aprovados', (req, res) => {
    const resultado = alunos.map(aluno => {
        const media = (aluno.nota1 + aluno.nota2) / 2;

        return {
            nome: aluno.nome,
            status: media >= 6 ? 'aprovado' : 'reprovado'
        };
    });

    return res.json(resultado);
});

// BUSCAR ALUNO POR ID
app.get('/alunos/:id', (req, res) => {
    const id = Number(req.params.id);

    const aluno = alunos.find(aluno => aluno.id === id);

    if (!aluno) {
        return res.status(404).json({
            message: 'Aluno não encontrado!'
        });
    }

    return res.json(aluno);
});

// CADASTRAR ALUNO
app.post('/alunos', (req, res) => {
    const { id, nome, ra, nota1, nota2 } = req.body;

    if (
        !Number.isInteger(id) ||
        typeof nome !== 'string' || !nome.trim() ||
        typeof ra !== 'string' || !ra.trim() ||
        typeof nota1 !== 'number' || !Number.isFinite(nota1) ||
        typeof nota2 !== 'number' || !Number.isFinite(nota2)
    ) {
        return res.status(400).json({
            message: 'Dados do aluno inválidos!'
        });
    }

    const alunoExiste = alunos.find(aluno => aluno.id === id);

    if (alunoExiste) {
        return res.status(400).json({
            message: 'Já existe um aluno com esse ID!'
        });
    }

    const novoAluno = { id, nome, ra, nota1, nota2 };

    alunos.push(novoAluno);

    return res.status(201).json({
        message: 'Aluno cadastrado com sucesso!',
        aluno: novoAluno
    });
});

// ALTERAR ALUNO
app.put('/alunos/:id', (req, res) => {
    const id = Number(req.params.id);

    const aluno = alunos.find(aluno => aluno.id === id);

    if (!aluno) {
        return res.status(404).json({
            message: 'Aluno não encontrado!'
        });
    }

    const { nome, ra, nota1, nota2 } = req.body;

    if (
        typeof nome !== 'string' || !nome.trim() ||
        typeof ra !== 'string' || !ra.trim() ||
        typeof nota1 !== 'number' || !Number.isFinite(nota1) ||
        typeof nota2 !== 'number' || !Number.isFinite(nota2)
    ) {
        return res.status(400).json({
            message: 'Dados do aluno inválidos!'
        });
    }

    aluno.nome = nome;
    aluno.ra = ra;
    aluno.nota1 = nota1;
    aluno.nota2 = nota2;

    return res.json({
        message: 'Aluno atualizado com sucesso!',
        aluno
    });
});

// EXCLUIR ALUNO
app.delete('/alunos/:id', (req, res) => {
    const id = Number(req.params.id);

    const indice = alunos.findIndex(aluno => aluno.id === id);

    if (indice === -1) {
        return res.status(404).json({
            message: 'Aluno não encontrado!'
        });
    }

    alunos.splice(indice, 1);

    return res.json({
        message: 'Aluno excluído com sucesso!'
    });
});

// INICIAR SERVIDOR
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
